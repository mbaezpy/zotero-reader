import React, { useCallback, useContext, useEffect, useRef, useState, memo } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';
import { pressedNextKey, pressedPreviousKey } from '../../lib/utilities';
import { ReaderContext } from '../../reader';
import IconOptions from '../../../../res/icons/16/options.svg';

function IconCheckCircle() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5"/>
			<path d="M6.5 10.2 8.8 12.5 13.8 7.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	);
}

function IconWarningCircle() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5"/>
			<path d="M10 5.8v5.1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
			<circle cx="10" cy="14.1" r="1" fill="currentColor"/>
		</svg>
	);
}

function IconCircle() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5"/>
		</svg>
	);
}

function IconPlus() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M10 4.5v11M4.5 10h11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
		</svg>
	);
}

const SegmentThumbnail = memo(({ thumbnail, selected, muted, pageLabel, onContextMenu }) => {
	const { l10n } = useLocalization();

	return (
		<div
			className={cx('thumbnail prepper-segments-thumbnail', { selected, 'is-muted': muted })}
			data-page-index={thumbnail.pageIndex}
			onContextMenu={onContextMenu}
			role="option"
			aria-label={l10n.getString('reader-page') + pageLabel}
			aria-selected={selected}
			id={`prepper_segment_thumbnail_${thumbnail.pageIndex}`}
		>
			<div className="image">
				{thumbnail.image
					? <img width={thumbnail.width} height={thumbnail.height} src={thumbnail.image} draggable={false} />
					: <div className="placeholder" style={{ width: thumbnail.width + 'px', height: thumbnail.height + 'px' }} />
				}
			</div>
			<div className="label">{pageLabel}</div>
		</div>
	);
});

SegmentThumbnail.displayName = 'SegmentThumbnail';

function pageRange(startPage, endPage) {
	return startPage === endPage ? `Page ${startPage}` : `Pages ${startPage}-${endPage}`;
}

function getSegmentStatus(segment) {
	switch (segment.status) {
		case 'validated':
			return { label: 'Validated', tone: 'success', icon: <IconCheckCircle/> };
		case 'user_corrected':
			return { label: 'Corrected', tone: 'success', icon: <IconCheckCircle/> };
		case 'needs_attention':
			return { label: 'Needs attention', tone: 'warning', icon: <IconWarningCircle/> };
		case 'unreviewed':
		default:
			return { label: 'Unreviewed', tone: 'neutral', icon: <IconCircle/> };
	}
}

function isSegmentReady(segment) {
	return segment.status === 'validated' || segment.status === 'user_corrected';
}

function pagesForRange(startPage, endPage, pageCount) {
	let start = Math.max(1, startPage || 1);
	let end = Math.min(pageCount, endPage || start);
	let pages = [];
	for (let page = start; page <= end; page++) {
		pages.push(page);
	}
	return pages;
}

function PrepperSegmentsView(props) {
	const { l10n } = useLocalization();
	const containerRef = useRef();
	const [selectedPages, setSelectedPages] = useState([]);
	const [openMenuId, setOpenMenuId] = useState(null);
	const { platform } = useContext(ReaderContext);
	const pageCount = props.sourcePageCount || props.thumbnails.length;
	const segments = (props.segments || []).slice().sort((left, right) => left.startPage - right.startPage);
	const unassignedPageRanges = props.unassignedPageRanges || [];
	const orderedSections = [
		...segments.map(segment => ({ type: 'segment', key: segment.id, startPage: segment.startPage, value: segment })),
		...unassignedPageRanges.map(range => ({ type: 'unassigned', key: `unassigned:${range.startPage}:${range.endPage}`, startPage: range.startPage, value: range })),
	].sort((left, right) => left.startPage - right.startPage);

	useEffect(() => {
		if (!props.currentPageIndex && props.currentPageIndex !== 0) {
			return;
		}
		if (!selectedPages.length) {
			let currentPage = props.currentPageIndex + 1;
			setSelectedPages([currentPage]);
			containerRef.current?.querySelector(`[data-page-index="${props.currentPageIndex}"]`)?.scrollIntoView({
				block: 'nearest',
				inline: 'nearest',
			});
		}
	}, [props.currentPageIndex]);

	useEffect(() => {
		if (props.activeSidebarView !== 'segments') {
			setOpenMenuId(null);
		}
	}, [props.activeSidebarView]);

	useEffect(() => {
		let options = {
			root: document.querySelector('.sidebar-content'),
			rootMargin: '200px',
			threshold: 1.0,
		};

		function intersectionCallback(entries) {
			let pageIndexes = [];
			for (let entry of entries) {
				if (entry.isIntersecting) {
					let pageIndex = parseInt(entry.target.getAttribute('data-page-index'));
					pageIndexes.unshift(pageIndex);
				}
			}
			if (pageIndexes.length) {
				props.onRenderThumbnails(pageIndexes);
			}
		}

		const observer = new IntersectionObserver(intersectionCallback, options);
		let nodes = containerRef.current?.querySelectorAll('.thumbnail') || [];
		for (let node of nodes) {
			observer.observe(node);
		}
		return () => observer.disconnect();
	}, [props.thumbnails, props.segments, props.unassignedPageRanges]);

	useEffect(() => {
		if (!openMenuId) {
			return undefined;
		}

		function handlePointerDown(event) {
			if (!event.target.closest('.prepper-segments-section-actions')) {
				setOpenMenuId(null);
			}
		}

		function handleDocumentKeyDown(event) {
			if (event.key === 'Escape') {
				setOpenMenuId(null);
			}
		}

		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleDocumentKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleDocumentKeyDown);
		};
	}, [openMenuId]);

	function emitAction(event, payload = {}) {
		setOpenMenuId(null);
		props.onPrepperAction?.({
			id: event,
			label: event,
			event,
			payload,
		});
	}

	function selectPages(nextPages) {
		let normalized = [...new Set(nextPages)].filter(page => page >= 1 && page <= pageCount).sort((a, b) => a - b);
		setSelectedPages(normalized);
		emitAction('prepper:selectSourcePages', { selectedPages: normalized });
	}

	function handleMouseDown(event) {
		let thumbnail = event.target.closest('.thumbnail');
		if (!thumbnail) {
			return;
		}

		let pageIndex = parseInt(thumbnail.getAttribute('data-page-index'));
		let page = pageIndex + 1;
		if (event.buttons !== 1 && selectedPages.includes(page)) {
			return;
		}
		if (event.shiftKey) {
			let anchor = selectedPages[selectedPages.length - 1] || page;
			let min = Math.min(anchor, page);
			let max = Math.max(anchor, page);
			let range = [];
			for (let next = min; next <= max; next++) {
				range.push(next);
			}
			selectPages([...selectedPages, ...range]);
		}
		else if (event.metaKey || event.ctrlKey) {
			if (selectedPages.includes(page)) {
				selectPages(selectedPages.filter(value => value !== page));
			}
			else {
				selectPages([...selectedPages, page]);
			}
		}
		else {
			selectPages([page]);
			props.onNavigate({ pageIndex });
		}
	}

	function handleKeyDown(event) {
		let current = selectedPages[selectedPages.length - 1] || (props.currentPageIndex || 0) + 1;
		let nextPage = current;
		if (pressedPreviousKey(event)) {
			nextPage = Math.max(1, current - 1);
		}
		else if (pressedNextKey(event)) {
			nextPage = Math.min(pageCount, current + 1);
		}
		else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'a') {
			event.preventDefault();
			selectPages(pagesForRange(1, pageCount, pageCount));
			return;
		}
		else if (event.key === 'Escape') {
			selectPages([(props.currentPageIndex || 0) + 1]);
			return;
		}
		else {
			return;
		}

		event.preventDefault();
		if (event.shiftKey) {
			selectPages([...selectedPages, nextPage]);
		}
		else {
			selectPages([nextPage]);
			props.onNavigate({ pageIndex: nextPage - 1 });
		}
		containerRef.current?.querySelector(`[data-page-index="${nextPage - 1}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	const handleContextMenu = useCallback((event) => {
		if (platform === 'web') {
			return;
		}
		event.preventDefault();
	}, [platform]);

	function createDocumentFromRange(range) {
		emitAction('prepper:createSegment', {
			startPage: range.startPage,
			endPage: range.endPage,
			selectedPages,
		});
	}

	function renderThumbnail(page, muted = false) {
		let thumbnail = props.thumbnails[page - 1];
		if (!thumbnail) {
			return null;
		}
		let pageLabel = props.pageLabels[page - 1] || String(page);
		return (
			<SegmentThumbnail
				key={page}
				thumbnail={thumbnail}
				selected={selectedPages.includes(page)}
				muted={muted}
				pageLabel={pageLabel}
				onContextMenu={handleContextMenu}
			/>
		);
	}

	function renderSegmentMenu(segment) {
		if (openMenuId !== segment.id) {
			return null;
		}
		let payload = {
			segmentId: segment.id,
			documentId: segment.documentId,
			documentVersionId: segment.documentVersionId,
			startPage: segment.startPage,
			endPage: segment.endPage,
		};
		let ready = isSegmentReady(segment);
		return (
			<div className="prepper-segments-menu">
				<button type="button" onClick={() => emitAction('prepper:openSegmentDocument', payload)}>Open document</button>
				<button type="button" onClick={() => emitAction('prepper:editSegmentRange', payload)}>Edit range</button>
				<button type="button" onClick={() => emitAction('prepper:editSegmentMetadata', payload)}>Edit metadata</button>
				<button type="button" onClick={() => emitAction('prepper:changeSegmentType', payload)}>Change type</button>
				<button type="button" onClick={() => emitAction(ready ? 'prepper:undoValidateDocument' : 'prepper:validateDocument', payload)}>
					{ready ? 'Undo validation' : 'Validate'}
				</button>
				<button type="button" onClick={() => emitAction('prepper:deleteSegment', payload)}>Unassign document</button>
			</div>
		);
	}

	function renderSegment(segment) {
		let status = getSegmentStatus(segment);
		let meta = [
			pageRange(segment.startPage, segment.endPage),
			segment.versionLabel,
			status.label,
		].filter(Boolean).join(' · ');
		return (
			<section key={segment.id} className={cx('prepper-segments-section', `tone-${status.tone}`)}>
				<header className="prepper-segments-section-header">
					<div className="prepper-segments-section-heading">
						<div className="prepper-segments-section-title">{segment.title}</div>
						<div className="prepper-segments-section-meta">
							<span className={cx('prepper-segments-status-icon', `tone-${status.tone}`)} title={status.label}>{status.icon}</span>
							<span>{meta}</span>
						</div>
					</div>
					<div className="prepper-segments-section-actions">
						<button
							type="button"
							className="toolbar-button"
							title="Document actions"
							aria-label="Document actions"
							onClick={() => setOpenMenuId(openMenuId === segment.id ? null : segment.id)}
						><IconOptions/></button>
						{renderSegmentMenu(segment)}
					</div>
				</header>
				<div className="prepper-segments-thumbnails">
					{pagesForRange(segment.startPage, segment.endPage, pageCount).map(page => renderThumbnail(page))}
				</div>
			</section>
		);
	}

	function renderUnassignedRange(range) {
		let rangeId = `unassigned:${range.startPage}:${range.endPage}`;
		return (
			<section key={rangeId} className="prepper-segments-section is-unassigned">
				<header className="prepper-segments-section-header">
					<div className="prepper-segments-section-heading">
						<div className="prepper-segments-section-title">Unassigned pages</div>
						<div className="prepper-segments-section-meta">{pageRange(range.startPage, range.endPage)}</div>
					</div>
					<button
						type="button"
						className="toolbar-button prepper-segments-add-button"
						title="Create document"
						aria-label="Create document"
						onClick={() => createDocumentFromRange(range)}
					><IconPlus/></button>
				</header>
				<div className="prepper-segments-thumbnails">
					{pagesForRange(range.startPage, range.endPage, pageCount).map(page => renderThumbnail(page, true))}
				</div>
			</section>
		);
	}

	return (
		<div id="prepperSegmentsView" className="thumbnails-view prepper-segments-view" role="tabpanel" aria-labelledby="viewPrepper-segments">
			<div className="prepper-segments-header">
				<div>
					<div className="prepper-segments-title">Segments</div>
					<div className="prepper-segments-selection">{selectedPages.length ? `${selectedPages.length} pages selected` : 'No pages selected'}</div>
				</div>
			</div>
			<div
				className="prepper-segments-content"
				data-tabstop={1}
				onKeyDown={handleKeyDown}
				onMouseDown={handleMouseDown}
				ref={containerRef}
				tabIndex={-1}
				role="listbox"
				aria-label="Segments"
				aria-activedescendant={`prepper_segment_thumbnail_${(selectedPages[selectedPages.length - 1] || 1) - 1}`}
				aria-multiselectable="true"
			>
				{orderedSections.map(section => section.type === 'segment'
					? renderSegment(section.value)
					: renderUnassignedRange(section.value)
				)}
				{!orderedSections.length &&
					<div className="prepper-reader-sidebar-placeholder">
						<div className="prepper-reader-sidebar-placeholder-title">No document segments</div>
						<div className="prepper-reader-sidebar-placeholder-text">Create documents from source pages to review this source.</div>
					</div>
				}
			</div>
		</div>
	);
}

export default PrepperSegmentsView;
