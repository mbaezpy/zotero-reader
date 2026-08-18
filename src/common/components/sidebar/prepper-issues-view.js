import React, { useEffect, useMemo, useState } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';

function readable(value) {
	if (!value) {
		return '';
	}
	return String(value)
		.replace(/[_-]+/g, ' ')
		.replace(/\b\w/g, char => char.toUpperCase());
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

function pageLabel(page, l10n) {
	return typeof page === 'number' ? l10n.getString('prepper-page', { page }) : l10n.getString('prepper-unresolved-location');
}

// The Document Reader continues to use its existing page-oriented grouping.
// Source Reader owns the source/document/unresolved grouping below.
function legacyIssueLocation(issue, l10n) {
	if (Array.isArray(issue.evidencePages) && issue.evidencePages.length) {
		return issue.evidencePages.length === 1
			? pageLabel(issue.evidencePages[0], l10n)
			: l10n.getString('prepper-affected-pages-location');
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

function legacyIssueGroups(issues, l10n) {
	const groups = new Map();
	for (const issue of issues) {
		const key = legacyIssueLocation(issue, l10n);
		if (!groups.has(key)) {
			groups.set(key, { key, kind: 'document-reader', label: key, issues: [] });
		}
		groups.get(key).issues.push(issue);
	}
	return [...groups.values()];
}

function uniquePages(values) {
	return [...new Set((values || []).filter(page => Number.isInteger(page) && page >= 1))]
		.sort((left, right) => left - right);
}

function issuePages(issue, coordinate) {
	const pluralKey = coordinate === 'document' ? 'documentPages' : 'sourcePages';
	const singleKey = coordinate === 'document' ? 'documentPage' : 'sourcePage';
	const pages = uniquePages(issue[pluralKey]);
	if (pages.length) {
		return pages;
	}
	if (Number.isInteger(issue[singleKey])) {
		return [issue[singleKey]];
	}
	return coordinate === 'source' ? uniquePages(issue.evidencePages) : [];
}

function issuePageLinks(issue, preferredCoordinate) {
	const documentPages = issuePages(issue, 'document');
	const sourcePages = issuePages(issue, 'source');
	const useDocumentPages = preferredCoordinate === 'document' && documentPages.length > 0;
	const displayPages = useDocumentPages ? documentPages : sourcePages;
	return {
		coordinate: useDocumentPages ? 'document' : 'source',
		pages: displayPages.map((page, index) => ({
			label: page,
			sourcePage: useDocumentPages
				? sourcePages[index] || issue.sourcePage || firstIssuePage(issue)
				: page,
		})),
	};
}

function sourceIssueGroups(issues, segments, l10n) {
	const activeDocuments = (segments || [])
		.filter(segment => segment?.segmentState === 'active' && segment?.lifecycleStatus === 'active')
		.sort((left, right) => (left.startPage || 0) - (right.startPage || 0));
	const documentsById = new Map(activeDocuments.map(segment => [segment.documentId || segment.id, {
		id: segment.documentId || segment.id,
		label: segment.title,
		issues: [],
	}]));
	const sourceIssues = [];
	const unresolvedIssues = [];

	for (const issue of issues) {
		if (issue.scope === 'source') {
			sourceIssues.push(issue);
			continue;
		}
		const attachmentStatus = issue.attachmentStatus;
		const attachmentIsUnresolved = attachmentStatus === 'orphaned' || attachmentStatus === 'ambiguous';
		const document = issue.documentId ? documentsById.get(issue.documentId) : null;
		if (attachmentIsUnresolved || !document) {
			unresolvedIssues.push(issue);
			continue;
		}
		document.issues.push(issue);
	}

	const groups = [];
	if (sourceIssues.length) {
		groups.push({ key: 'source', kind: 'source', label: l10n.getString('prepper-issue-group-source'), issues: sourceIssues });
	}
	const documentGroups = [...documentsById.values()].filter(group => group.issues.length);
	if (documentGroups.length) {
		groups.push({ key: 'documents', kind: 'documents', label: l10n.getString('prepper-issue-group-documents'), documentGroups });
	}
	if (unresolvedIssues.length) {
		groups.push({ key: 'unresolved', kind: 'unresolved', label: l10n.getString('prepper-issue-group-unassigned'), issues: unresolvedIssues });
	}
	return groups;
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

	const groups = useMemo(() => {
		if (props.isSourceReader) {
			return sourceIssueGroups(issues, props.segments, l10n);
		}
		return legacyIssueGroups(issues, l10n);
	}, [issues, l10n, props.isSourceReader, props.segments]);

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

	function renderIssue(issue, preferredCoordinate = 'source') {
		const transitions = issueTransitionOptions(issue);
		const isLegacyDocumentReader = preferredCoordinate === 'legacy';
		const pageLinks = isLegacyDocumentReader
			? {
				coordinate: 'legacy',
				pages: uniquePages(issue.evidencePages).map(page => ({ label: page, sourcePage: page })),
			}
			: issuePageLinks(issue, preferredCoordinate);
		const pagesLabel = isLegacyDocumentReader
			? l10n.getString('prepper-affected-pages')
			: pageLinks.coordinate === 'document'
				? l10n.getString('prepper-document-pages')
				: l10n.getString('prepper-source-pages');
		const affectedDocuments = props.isSourceReader && Array.isArray(issue.affectedDocuments)
			? issue.affectedDocuments
			: [];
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
				{pageLinks.pages.length > 0 &&
					<div className="prepper-issue-pages">
						<span className="prepper-issue-pages-label">{pagesLabel}</span>
						<span className="prepper-issue-pages-list">
							{pageLinks.pages.map((page, index) => (
								<button
									key={`${issue.id}:page:${page.label}:${index}`}
									type="button"
									className="prepper-issue-page-button"
									onClick={event => handlePageShortcut(event, issue, page.sourcePage)}
								>
									{page.label}
								</button>
							))}
						</span>
					</div>
				}
				{affectedDocuments.length > 0 &&
					<div className="prepper-issue-affected-documents">
						<div className="prepper-issue-affected-documents-label">{l10n.getString('prepper-affected-documents')}</div>
						{affectedDocuments.map(document => (
							<div key={`${issue.id}:affected:${document.documentId}`} className="prepper-issue-affected-document">
								<div>
									<div className="prepper-issue-affected-document-title">{document.label}</div>
									{document.documentPages?.length > 0 &&
										<div className="prepper-issue-affected-document-meta">{l10n.getString('prepper-document-pages')}: {document.documentPages.join(', ')}</div>
									}
								</div>
								<button
									type="button"
									title={l10n.getString('prepper-go-to-document')}
									onClick={(event) => {
										event.stopPropagation();
										emitIssueEvent('prepper:goToAffectedDocument', issue, { documentId: document.documentId });
									}}
								>
									{l10n.getString('prepper-go-to-document')}
								</button>
							</div>
						))}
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
				{issues.length ? groups.map(group => (
					<section key={group.key} className={cx('prepper-issues-group', `is-${group.kind}`)}>
						{group.label && <div className="prepper-issues-group-title">{group.label}</div>}
						{group.kind === 'documents'
							? group.documentGroups.map(document => (
								<div key={document.id} className="prepper-issues-document-group">
									<div className="prepper-issues-document-title">{document.label}</div>
									{document.issues.map(issue => renderIssue(issue, 'document'))}
								</div>
							))
							: group.issues.map(issue => renderIssue(issue, group.kind === 'document-reader' ? 'legacy' : 'source'))}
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
