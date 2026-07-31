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

function issueLocation(issue) {
	if (Array.isArray(issue.evidencePages) && issue.evidencePages.length) {
		if (issue.evidencePages.length === 1) {
			return pageLabel(issue.evidencePages[0]);
		}
		return 'Affected pages';
	}
	if (typeof issue.documentPage === 'number') {
		return pageLabel(issue.documentPage);
	}
	if (typeof issue.sourcePage === 'number') {
		return pageLabel(issue.sourcePage);
	}
	if (issue.scope === 'source') {
		return 'Source finding';
	}
	if (issue.scope === 'document') {
		return 'Document finding';
	}
	return 'Unresolved location';
}

function issueTop(issue) {
	if (typeof issue.documentPage === 'number') {
		return issue.documentPage;
	}
	if (typeof issue.sourcePage === 'number') {
		return issue.sourcePage;
	}
	return Number.MAX_SAFE_INTEGER;
}

function isResolved(issue) {
	let status = issue.status;
	return status === 'resolved' || status === 'dismissed';
}

function issueSeveritySymbol(issue) {
	let severity = String(issue?.severity || '').toLowerCase();
	if (severity === 'high' || severity === 'critical') {
		return '!!';
	}
	return '!';
}

function issueStatusTone(issue) {
	let status = String(issue?.status || 'new').toLowerCase();
	if (status === 'confirmed') {
		return 'status-confirmed';
	}
	if (status === 'deferred') {
		return 'status-deferred';
	}
	if (status === 'resolved') {
		return 'status-resolved';
	}
	if (status === 'dismissed') {
		return 'status-dismissed';
	}
	return 'status-new';
}

function issueTransitionOptions(issue) {
	let status = String(issue?.status || 'new').toLowerCase();
	switch (status) {
		case 'confirmed':
			return {
				quick: ['resolved', 'deferred'],
				menu: ['dismissed'],
			};
		case 'deferred':
			return {
				quick: ['confirmed', 'resolved'],
				menu: ['dismissed'],
			};
		case 'resolved':
			return {
				quick: ['confirmed', 'deferred'],
				menu: ['dismissed'],
			};
		case 'dismissed':
			return {
				quick: ['confirmed', 'deferred'],
				menu: ['resolved'],
			};
		default:
			return {
				quick: ['confirmed', 'resolved'],
				menu: ['dismissed', 'deferred'],
			};
	}
}

function actionLabel(action) {
	if (action === 'confirmed') {
		return 'Confirm';
	}
	if (action === 'resolved') {
		return 'Resolve';
	}
	if (action === 'dismissed') {
		return 'Dismiss';
	}
	if (action === 'deferred') {
		return 'Defer';
	}
	return readable(action);
}

function issueSource(issue) {
	return issue.source || '';
}

function firstIssuePage(issue) {
	if (Array.isArray(issue.evidencePages) && issue.evidencePages.length) {
		return issue.evidencePages[0];
	}
	return issue.documentPage || issue.sourcePage || null;
}

function issueGroups(issues) {
	let nextGroups = new Map();
	for (let issue of issues) {
		let key = issueLocation(issue);
		if (!nextGroups.has(key)) {
			nextGroups.set(key, { key, label: key, page: firstIssuePage(issue), issues: [] });
		}
		nextGroups.get(key).issues.push(issue);
	}
	return Array.from(nextGroups.values());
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
		return (props.issues || [])
			.filter(issue => showQualityIssues)
			.filter(issue => showResolved || !isResolved(issue))
			.sort((left, right) => {
				let leftPage = firstIssuePage(left);
				let rightPage = firstIssuePage(right);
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
	}, [props.issues, showQualityIssues, showResolved]);

	const groups = useMemo(() => issueGroups(issues), [issues]);

	function emitIssueEvent(type, issue, extraPayload = {}) {
		setOpenIssueMenuId(null);
		props.onPrepperAction?.({
			id: type,
			label: type,
			event: type,
			payload: {
				qualityIssueId: issue.id,
				annotationId: issue.annotationId || undefined,
				page: firstIssuePage(issue) || undefined,
				pages: issue.evidencePages || [],
				sourcePage: issue.sourcePage || undefined,
				documentPage: issue.documentPage || undefined,
				scope: issue.scope,
				sourceId: issue.sourceId || undefined,
				documentId: issue.documentId || undefined,
				...extraPayload,
			},
		});
	}

	function navigateToIssue(issue, pageOverride = null) {
		const page = typeof pageOverride === 'number' ? pageOverride : firstIssuePage(issue);
		if (page) {
			props.onNavigate?.({ pageIndex: page - 1 });
		}
		if (issue.annotationId) {
			props.onSelectAnnotations?.([issue.annotationId]);
			props.onNavigate?.({ annotationID: issue.annotationId });
		}
	}

	function handleClick(issue) {
		setOpenIssueMenuId(null);
		navigateToIssue(issue);
		emitIssueEvent('prepper:qualityIssueClicked', issue);
	}

	function handlePageShortcut(event, issue, page) {
		event.stopPropagation();
		navigateToIssue(issue, page);
		emitIssueEvent('prepper:qualityIssueClicked', issue, { page });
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
						<div className="prepper-issues-group-title">{group.label}</div>
						{group.issues.map(issue => {
							let transitions = issueTransitionOptions(issue);
							return (
							<div
								key={issue.id}
								className={cx('prepper-issue-row', {
									selected: props.selectedQualityIssueId && props.selectedQualityIssueId === issue.id,
									resolved: isResolved(issue),
								})}
							>
								<button type="button" className="prepper-issue-main" onClick={() => handleClick(issue)}>
									<span className={cx('prepper-issue-marker', issueStatusTone(issue), `severity-${issue.severity || 'medium'}`)} aria-hidden="true">
										{issueSeveritySymbol(issue)}
									</span>
									<span className="prepper-issue-copy">
										<span className="prepper-issue-title">{issue.title}</span>
										<span className="prepper-issue-meta">
											{[
												readable(issue.scope),
												readable(issueSource(issue)),
												readable(issue.status),
												readable(issue.severity),
											].filter(Boolean).join(' · ')}
										</span>
										{issue.body && <span className="prepper-issue-body">{issue.body}</span>}
									</span>
								</button>
								{Array.isArray(issue.evidencePages) && issue.evidencePages.length > 0 &&
									<div className="prepper-issue-pages">
										<span className="prepper-issue-pages-label">Affected pages:</span>
										<span className="prepper-issue-pages-list">
											{issue.evidencePages.map((page) => (
												<button
													key={`${issue.id}:page:${page}`}
													type="button"
													className="prepper-issue-page-button"
													onClick={event => handlePageShortcut(event, issue, page)}
												>
													{page}
												</button>
											))}
										</span>
									</div>
								}
								<div className="prepper-issue-actions" aria-label="Issue actions">
									{transitions.quick.map((action) => (
										<button
											key={`${issue.id}:${action}`}
											type="button"
											title={actionLabel(action)}
											onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action })}
										>
											{actionLabel(action)}
										</button>
									))}
									{transitions.menu.length > 0 &&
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
													{transitions.menu.map((action) => (
														<button
															key={`${issue.id}:menu:${action}`}
															type="button"
															title={actionLabel(action)}
															onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action })}
														>
															{actionLabel(action)}
														</button>
													))}
												</div>
											}
										</div>
									}
								</div>
							</div>
							);
						})}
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
