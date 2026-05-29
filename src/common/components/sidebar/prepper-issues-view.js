import React, { useEffect, useMemo, useState } from 'react';
import cx from 'classnames';

function pageLabel(page) {
	return typeof page === 'number' ? `Page ${page}` : 'Unresolved location';
}

function readable(value) {
	if (!value) {
		return '';
	}
	return String(value)
		.replace(/[_-]+/g, ' ')
		.replace(/\b\w/g, char => char.toUpperCase());
}

function issuePage(issue) {
	return issue.anchor?.documentPage || issue.anchor?.sourcePage || null;
}

function issueTop(issue) {
	return typeof issue.anchor?.bbox?.y === 'number' ? issue.anchor.bbox.y : Number.MAX_SAFE_INTEGER;
}

function isResolved(issue) {
	let status = issue.qualityIssue?.status;
	return status === 'resolved' || status === 'dismissed';
}

function issueSource(issue) {
	return issue.qualityIssue?.source || issue.source || '';
}

function PrepperIssuesView(props) {
	const [showQualityIssues, setShowQualityIssues] = useState(props.layerSettings?.showQualityIssues !== false);
	const [showResolved, setShowResolved] = useState(!!props.layerSettings?.showResolved);
	const [openIssueMenuId, setOpenIssueMenuId] = useState(null);

	useEffect(() => {
		if (!openIssueMenuId) {
			return undefined;
		}
		function handlePointerDown(event) {
			if (!event.target.closest?.('.prepper-issue-more')) {
				setOpenIssueMenuId(null);
			}
		}
		function handleKeyDown(event) {
			if (event.key === 'Escape') {
				setOpenIssueMenuId(null);
			}
		}
		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [openIssueMenuId]);

	const issues = useMemo(() => {
		return (props.annotations || [])
			.filter(annotation => annotation.kind === 'quality_issue')
			.filter(annotation => showQualityIssues)
			.filter(annotation => showResolved || !isResolved(annotation))
			.sort((left, right) => {
				let leftPage = issuePage(left);
				let rightPage = issuePage(right);
				if (leftPage === null && rightPage !== null) {
					return 1;
				}
				if (leftPage !== null && rightPage === null) {
					return -1;
				}
				if (leftPage !== rightPage) {
					return (leftPage || 0) - (rightPage || 0);
				}
				return issueTop(left) - issueTop(right);
			});
	}, [props.annotations, showQualityIssues, showResolved]);

	const groups = useMemo(() => {
		let nextGroups = new Map();
		for (let issue of issues) {
			let page = issuePage(issue);
			let key = page === null ? 'unresolved' : String(page);
			if (!nextGroups.has(key)) {
				nextGroups.set(key, { key, page, issues: [] });
			}
			nextGroups.get(key).issues.push(issue);
		}
		return Array.from(nextGroups.values());
	}, [issues]);

	function emitIssueEvent(type, issue, extraPayload = {}) {
		setOpenIssueMenuId(null);
		props.onPrepperAction?.({
			id: type,
			label: type,
			event: type,
			payload: {
				qualityIssueId: issue.qualityIssue?.id || issue.linkedEntity?.id,
				annotationId: issue.id,
				page: issuePage(issue) || undefined,
				sourcePage: issue.anchor?.sourcePage || undefined,
				documentPage: issue.anchor?.documentPage || undefined,
				anchorType: issue.anchor?.type,
				bbox: issue.anchor?.bbox,
				textQuote: issue.anchor?.textQuote,
				...extraPayload,
			},
		});
	}

	function handleClick(issue) {
		setOpenIssueMenuId(null);
		let annotationId = issue.id;
		let page = issuePage(issue);
		if (page) {
			props.onNavigate?.({ pageIndex: page - 1 });
		}
		if (annotationId) {
			props.onSelectAnnotations?.([annotationId]);
			props.onNavigate?.({ annotationID: annotationId });
		}
		emitIssueEvent('prepper:qualityIssueClicked', issue);
	}

	function handleLayerChange(nextShowQualityIssues, nextShowResolved) {
		setShowQualityIssues(nextShowQualityIssues);
		setShowResolved(nextShowResolved);
		props.onPrepperAction?.({
			id: 'quality-issue-layer-changed',
			label: 'Quality issue layer changed',
			event: 'prepper:qualityIssueLayerChanged',
			payload: {
				showQualityIssues: nextShowQualityIssues,
				showResolved: nextShowResolved,
			},
		});
	}

	return (
		<div className="prepper-issues-view">
			<div className="prepper-issues-header">
				<div>
					<div className="prepper-issues-title">Quality issues</div>
					<div className="prepper-issues-count">{issues.length} visible</div>
				</div>
				<div className="prepper-issues-filters">
					<label>
						<input
							type="checkbox"
							checked={showQualityIssues}
							onChange={event => handleLayerChange(event.target.checked, showResolved)}
						/>
						<span>Show issues</span>
					</label>
					<label>
						<input
							type="checkbox"
							checked={showResolved}
							onChange={event => handleLayerChange(showQualityIssues, event.target.checked)}
						/>
						<span>Resolved</span>
					</label>
				</div>
			</div>
			<div className="prepper-issues-content">
				{groups.length ? groups.map(group => (
					<section key={group.key} className="prepper-issues-group">
						<div className="prepper-issues-group-title">{pageLabel(group.page)}</div>
						{group.issues.map(issue => (
							<div
								key={issue.id}
								className={cx('prepper-issue-row', {
									selected: props.selectedQualityIssueId && props.selectedQualityIssueId === issue.qualityIssue?.id,
									resolved: isResolved(issue),
								})}
							>
								<button type="button" className="prepper-issue-main" onClick={() => handleClick(issue)}>
									<span className={cx('prepper-issue-marker', `severity-${issue.qualityIssue?.severity || 'medium'}`)} aria-hidden="true">!</span>
									<span className="prepper-issue-copy">
										<span className="prepper-issue-title">{issue.title}</span>
										<span className="prepper-issue-meta">
											{[
												readable(issueSource(issue)),
												readable(issue.qualityIssue?.status),
												readable(issue.qualityIssue?.severity),
											].filter(Boolean).join(' · ')}
										</span>
										{issue.body && <span className="prepper-issue-body">{issue.body}</span>}
									</span>
								</button>
								<div className="prepper-issue-actions" aria-label="Issue actions">
									<button type="button" title="Confirm" onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action: 'confirmed' })}>Confirm</button>
									<button type="button" title="Resolve" onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action: 'resolved' })}>Resolve</button>
									<div className="prepper-issue-more">
										<button
											type="button"
											title="More issue actions"
											aria-label="More issue actions"
											onClick={(event) => {
												event.stopPropagation();
												setOpenIssueMenuId(openIssueMenuId === issue.id ? null : issue.id);
											}}
										>
											More
										</button>
										{openIssueMenuId === issue.id &&
											<div className="prepper-issue-more-menu">
												<button type="button" title="Dismiss" onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action: 'dismissed' })}>Dismiss</button>
												<button type="button" title="Defer" onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action: 'deferred' })}>Defer</button>
											</div>
										}
									</div>
								</div>
							</div>
						))}
					</section>
				)) : (
					<div className="prepper-reader-sidebar-placeholder">
						<div className="prepper-reader-sidebar-placeholder-title">No visible quality issues</div>
						<div className="prepper-reader-sidebar-placeholder-text">Quality issues linked to this document will appear here.</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default PrepperIssuesView;
