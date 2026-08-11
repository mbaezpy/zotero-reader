import React, { useEffect, useMemo, useState } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';

function pageLabel(page, l10n) {
	return typeof page === 'number' ? l10n.getString('prepper-page', { page }) : l10n.getString('prepper-unresolved-location');
}

function readable(value) {
	if (!value) {
		return '';
	}
	return String(value)
		.replace(/[_-]+/g, ' ')
		.replace(/\b\w/g, char => char.toUpperCase());
}

function issueLocation(issue, l10n) {
	if (Array.isArray(issue.evidencePages) && issue.evidencePages.length) {
		if (issue.evidencePages.length === 1) {
			return pageLabel(issue.evidencePages[0], l10n);
		}
		return l10n.getString('prepper-affected-pages-location');
	}
	if (typeof issue.documentPage === 'number') {
		return pageLabel(issue.documentPage, l10n);
	}
	if (typeof issue.sourcePage === 'number') {
		return pageLabel(issue.sourcePage, l10n);
	}
	if (issue.scope === 'source') {
		return l10n.getString('prepper-source-finding');
	}
	if (issue.scope === 'document') {
		return l10n.getString('prepper-document-finding');
	}
	return l10n.getString('prepper-unresolved-location');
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

function actionLabel(action, l10n) {
	if (action === 'confirmed') {
		return l10n.getString('prepper-confirm');
	}
	if (action === 'resolved') {
		return l10n.getString('prepper-resolve');
	}
	if (action === 'dismissed') {
		return l10n.getString('prepper-dismiss');
	}
	if (action === 'deferred') {
		return l10n.getString('prepper-defer');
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

function issueGroups(issues, l10n) {
	let nextGroups = new Map();
	for (let issue of issues) {
		let key = issueLocation(issue, l10n);
		if (!nextGroups.has(key)) {
			nextGroups.set(key, { key, label: key, page: firstIssuePage(issue), issues: [] });
		}
		nextGroups.get(key).issues.push(issue);
	}
	return Array.from(nextGroups.values());
}

function PrepperIssuesView(props) {
	const { l10n } = useLocalization();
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

	const groups = useMemo(() => issueGroups(issues, l10n), [issues, l10n]);

	function issueMetaLabel(value, prefix) {
		const normalized = String(value || '').toLowerCase();
		const key = `prepper-issue-${prefix}-${normalized}`;
		const label = l10n.getString(key);
		return label === key ? readable(value) : label;
	}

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
			label: l10n.getString('prepper-quality-issues'),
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
					<div className="prepper-issues-title">{l10n.getString('prepper-quality-issues')}</div>
					<div className="prepper-issues-count">{l10n.getString('prepper-issues-visible', { count: issues.length })}</div>
				</div>
				<div className="prepper-issues-filters">
					<label>
						<input
							type="checkbox"
							checked={showQualityIssues}
							onChange={event => handleLayerChange(event.target.checked, showResolved)}
						/>
						<span>{l10n.getString('prepper-show-issues')}</span>
					</label>
					<label>
						<input
							type="checkbox"
							checked={showResolved}
							onChange={event => handleLayerChange(showQualityIssues, event.target.checked)}
						/>
						<span>{l10n.getString('prepper-show-resolved')}</span>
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
														issueMetaLabel(issue.scope, 'scope'),
														readable(issueSource(issue)),
														issueMetaLabel(issue.status, 'status'),
														issueMetaLabel(issue.severity, 'severity'),
											].filter(Boolean).join(' · ')}
										</span>
										{issue.body && <span className="prepper-issue-body">{issue.body}</span>}
									</span>
								</button>
								{Array.isArray(issue.evidencePages) && issue.evidencePages.length > 0 &&
									<div className="prepper-issue-pages">
												<span className="prepper-issue-pages-label">{l10n.getString('prepper-affected-pages')}</span>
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
								<div className="prepper-issue-actions" aria-label={l10n.getString('prepper-issue-actions')}>
									{transitions.quick.map((action) => (
										<button
											key={`${issue.id}:${action}`}
											type="button"
											title={actionLabel(action, l10n)}
											onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action })}
										>
											{actionLabel(action, l10n)}
										</button>
									))}
									{transitions.menu.length > 0 &&
										<div className="prepper-issue-more">
											<button
												type="button"
												title={l10n.getString('prepper-more-issue-actions')}
												aria-label={l10n.getString('prepper-more-issue-actions')}
												onClick={(event) => {
													event.stopPropagation();
													setOpenIssueMenuId(openIssueMenuId === issue.id ? null : issue.id);
												}}
											>
													{l10n.getString('prepper-more-actions')}
											</button>
											{openIssueMenuId === issue.id &&
												<div className="prepper-issue-more-menu">
													{transitions.menu.map((action) => (
														<button
															key={`${issue.id}:menu:${action}`}
															type="button"
																title={actionLabel(action, l10n)}
															onClick={() => emitIssueEvent('prepper:qualityIssueAction', issue, { action })}
														>
																{actionLabel(action, l10n)}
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
						<div className="prepper-reader-sidebar-placeholder-title">{l10n.getString('prepper-no-visible-issues')}</div>
						<div className="prepper-reader-sidebar-placeholder-text">{l10n.getString('prepper-issues-will-appear')}</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default PrepperIssuesView;
