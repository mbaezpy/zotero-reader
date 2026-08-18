import React, { useCallback, useContext, useEffect, useRef, useState, memo } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';
import { pressedNextKey, pressedPreviousKey } from '../../lib/utilities';
import { ReaderContext } from '../../reader';
import IconOptions from '../../../../res/icons/16/options.svg';
import {
	getPrepperSegmentStatusKey,
	isPrepperSegmentNeedsAttention,
	isPrepperSegmentReviewed,
} from '../../prepper-segment-status';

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

function IconRemove() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<circle cx="10" cy="10" r="7.25" fill="currentColor" opacity="0.12"/>
			<path d="M7 7l6 6M13 7l-6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
		</svg>
	);
}

function IconArrowUp() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M10 15V5M6 9l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	);
}

function IconArrowDown() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M10 5v10m4-4-4 4-4-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	);
}

const SegmentThumbnail = memo(({
	thumbnail,
	selected,
	muted,
	pageLabel,
	onContextMenu,
	draggable = false,
	dragging = false,
	dragTitle = '',
	onDragStart,
	onDragEnd,
	boundaryAction = null,
	onBoundaryMove,
	removed = false,
}) => {
	const { l10n } = useLocalization();

	return (
		<div
			className={cx('thumbnail prepper-segments-thumbnail', {
				selected,
				'is-muted': muted,
				'is-boundary-draggable': draggable,
				'is-dragging': dragging,
			})}
			data-page-index={thumbnail.pageIndex}
			onContextMenu={onContextMenu}
			draggable={draggable}
			title={dragTitle || undefined}
			onDragStart={onDragStart}
			onDragEnd={onDragEnd}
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
				{boundaryAction && (
					<button
						type="button"
						className="prepper-segments-boundary-action"
						draggable={false}
						title={boundaryAction.label}
						aria-label={boundaryAction.label}
						onMouseDown={event => event.stopPropagation()}
						onDragStart={event => {
							event.preventDefault();
							event.stopPropagation();
						}}
						onClick={event => {
							event.preventDefault();
							event.stopPropagation();
							onBoundaryMove?.();
						}}
					>
						{boundaryAction.direction === 'up' ? <IconArrowUp/> : <IconArrowDown/>}
						<span>{boundaryAction.label}</span>
					</button>
				)}
				{removed && (
					<span className="prepper-segments-thumbnail-remove-indicator" aria-hidden="true">
						<IconRemove/>
					</span>
				)}
			</div>
			<div className="label">{pageLabel}</div>
		</div>
	);
});

SegmentThumbnail.displayName = 'SegmentThumbnail';

function pageRange(startPage, endPage, l10n) {
	return startPage === endPage
		? l10n.getString('prepper-page', { page: startPage })
		: l10n.getString('prepper-pages', { start: startPage, end: endPage });
}

function getExcludedReasonLabel(value, l10n) {
	switch (value) {
		case 'duplicate_document':
			return l10n.getString('prepper-duplicate-document');
		case 'incorrect_segmentation':
			return l10n.getString('prepper-incorrect-segmentation');
		case 'irrelevant_document':
			return l10n.getString('prepper-irrelevant-document');
		case 'imported_by_mistake':
			return l10n.getString('prepper-imported-by-mistake');
		case 'other':
			return l10n.getString('prepper-other');
		default:
			return value || '';
	}
}

function getSegmentStatus(segment, l10n) {
	switch (getPrepperSegmentStatusKey(segment)) {
	case 'removed':
		return { label: l10n.getString('prepper-removed'), tone: 'neutral', icon: <IconCircle/> };
	case 'superseded':
		return { label: l10n.getString('prepper-superseded'), tone: 'neutral', icon: <IconCircle/> };
	case 'reviewed':
		return {
			label: segment.status === 'user_corrected'
				? l10n.getString('prepper-corrected')
				: l10n.getString('prepper-validated'),
			tone: 'success',
			icon: <IconCheckCircle/>,
		};
	case 'needs_attention':
			return { label: l10n.getString('prepper-needs-attention'), tone: 'warning', icon: <IconWarningCircle/> };
	case 'unassigned':
	case 'unreviewed':
	default:
			return { label: l10n.getString('prepper-unreviewed'), tone: 'neutral', icon: <IconCircle/> };
	}
}

function isSegmentReady(segment) {
	return segment.segmentState === 'active' && isPrepperSegmentReviewed(segment);
}

function isEditableSegment(segment) {
	return segment.segmentState === 'active';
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

function boundaryPairKey(leftSegmentId, rightSegmentId) {
	return `${leftSegmentId}:${rightSegmentId}`;
}

function PrepperSegmentsView(props) {
	const { l10n } = useLocalization();
	const containerRef = useRef();
	const focusTimeoutRef = useRef(null);
	const handledFocusRequestKeyRef = useRef(null);
	const suppressNextPageSelectionRef = useRef(false);
	const [selectedPages, setSelectedPages] = useState([]);
	const [openMenuId, setOpenMenuId] = useState(null);
	const [draggedBoundary, setDraggedBoundary] = useState(null);
	const [activeDropZone, setActiveDropZone] = useState(null);
	const [highlightedSegmentId, setHighlightedSegmentId] = useState(null);
	const { platform } = useContext(ReaderContext);
	const pageCount = props.sourcePageCount || props.thumbnails.length;
	const segments = (props.segments || []).slice().sort((left, right) => left.startPage - right.startPage);
	const unassignedPageRanges = props.unassignedPageRanges || [];
	const activeSegments = segments.filter(segment => segment.segmentState === 'active');
	const removedSegments = segments.filter(segment => segment.segmentState === 'removed');
	const supersededSegments = segments.filter(segment => segment.segmentState === 'superseded');
	const reviewSummary = {
		reviewed: activeSegments.filter(isPrepperSegmentReviewed).length,
		unreviewed: activeSegments.filter(segment => getPrepperSegmentStatusKey(segment) === 'unreviewed').length,
		needsAttention: activeSegments.filter(isPrepperSegmentNeedsAttention).length,
	};
	const boundaryPairs = [];
	const segmentBoundaryMeta = new Map();
	for (let index = 0; index < activeSegments.length; index += 1) {
		const segment = activeSegments[index];
		segmentBoundaryMeta.set(segment.id, {
			canMoveStart: false,
			canMoveEnd: false,
		});
	}
	for (let index = 0; index < activeSegments.length - 1; index += 1) {
		const left = activeSegments[index];
		const right = activeSegments[index + 1];
		if (left.endPage + 1 !== right.startPage) {
			continue;
		}
		boundaryPairs.push({
			key: boundaryPairKey(left.id, right.id),
			left,
			right,
		});
		if (left.startPage < left.endPage) {
			segmentBoundaryMeta.set(left.id, {
				...segmentBoundaryMeta.get(left.id),
				canMoveEnd: true,
			});
		}
		if (right.startPage < right.endPage) {
			segmentBoundaryMeta.set(right.id, {
				...segmentBoundaryMeta.get(right.id),
				canMoveStart: true,
			});
		}
	}
	const boundaryPairMap = new Map(boundaryPairs.map(pair => [pair.key, pair]));

	useEffect(() => {
		if (!props.currentPageIndex && props.currentPageIndex !== 0) {
			return;
		}
		if (!selectedPages.length) {
			let currentPage = props.currentPageIndex + 1;
			const hasPendingSegmentFocus = props.focusedSegmentId
				&& props.focusedSegmentRequestKey != null
				&& props.focusedSegmentRequestKey !== handledFocusRequestKeyRef.current;
			if (suppressNextPageSelectionRef.current || hasPendingSegmentFocus) {
				if (hasPendingSegmentFocus) {
					suppressNextPageSelectionRef.current = true;
				}
				else {
					suppressNextPageSelectionRef.current = false;
				}
				containerRef.current?.querySelector(`[data-page-index="${props.currentPageIndex}"]`)?.scrollIntoView({
					block: 'nearest',
					inline: 'nearest',
				});
				return;
			}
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
			setDraggedBoundary(null);
			setActiveDropZone(null);
			setHighlightedSegmentId(null);
			suppressNextPageSelectionRef.current = false;
			if (focusTimeoutRef.current) {
				window.clearTimeout(focusTimeoutRef.current);
				focusTimeoutRef.current = null;
			}
		}
	}, [props.activeSidebarView]);

	useEffect(() => {
		return () => {
			if (focusTimeoutRef.current) {
				window.clearTimeout(focusTimeoutRef.current);
			}
		};
	}, []);

	useEffect(() => {
		if (props.activeSidebarView !== 'segments' || !props.focusedSegmentId
			|| props.focusedSegmentRequestKey == null
			|| props.focusedSegmentRequestKey === handledFocusRequestKeyRef.current) {
			return;
		}
		handledFocusRequestKeyRef.current = props.focusedSegmentRequestKey;
		const segment = segments.find(item => item.id === props.focusedSegmentId);
		if (!segment) {
			return;
		}
		suppressNextPageSelectionRef.current = true;
		window.requestAnimationFrame(() => {
			const section = containerRef.current?.querySelector(`[data-segment-id="${segment.id}"]`);
			section?.scrollIntoView({
				block: 'start',
				inline: 'nearest',
				behavior: 'smooth',
			});
			setHighlightedSegmentId(segment.id);
			if (focusTimeoutRef.current) {
				window.clearTimeout(focusTimeoutRef.current);
			}
			focusTimeoutRef.current = window.setTimeout(() => {
				setHighlightedSegmentId(current => current === segment.id ? null : current);
				suppressNextPageSelectionRef.current = false;
				focusTimeoutRef.current = null;
			}, 3200);
		});
	}, [props.focusedSegmentId, props.focusedSegmentRequestKey, props.activeSidebarView, props.segments, pageCount]);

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
		clearTransientFocus();
		setOpenMenuId(null);
		props.onPrepperAction?.({
			id: event,
			label: event,
			event,
			payload,
		});
	}

	function clearTransientFocus() {
		setHighlightedSegmentId(null);
		suppressNextPageSelectionRef.current = false;
		if (focusTimeoutRef.current) {
			window.clearTimeout(focusTimeoutRef.current);
			focusTimeoutRef.current = null;
		}
	}

	function selectPages(nextPages) {
		suppressNextPageSelectionRef.current = false;
		let normalized = [...new Set(nextPages)].filter(page => page >= 1 && page <= pageCount).sort((a, b) => a - b);
		setSelectedPages(normalized);
		emitAction('prepper:selectSourcePages', { selectedPages: normalized });
	}

	function handleMouseDown(event) {
		let thumbnail = event.target.closest('.thumbnail');
		if (!thumbnail) {
			return;
		}
		clearTransientFocus();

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
		clearTransientFocus();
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

	function boundaryAdjustPayload(pair, boundary) {
		if (!pair || !boundary) {
			return null;
		}
		if (boundary.segmentId === pair.left.id && boundary.kind === 'end' && boundary.page === pair.left.endPage) {
			return {
				leftDocumentId: pair.left.documentId,
				rightDocumentId: pair.right.documentId,
				newLeftEndPage: boundary.page - 1,
			};
		}
		if (boundary.segmentId === pair.right.id && boundary.kind === 'start' && boundary.page === pair.right.startPage) {
			return {
				leftDocumentId: pair.left.documentId,
				rightDocumentId: pair.right.documentId,
				newLeftEndPage: boundary.page,
			};
		}
		return null;
	}

	function handleBoundaryDragStart(event, boundary) {
		event.stopPropagation();
		clearTransientFocus();
		const dragSource = event.currentTarget;
		if (dragSource && event.dataTransfer?.setDragImage) {
			event.dataTransfer.setDragImage(
				dragSource,
				dragSource.offsetWidth / 2,
				dragSource.offsetHeight / 2,
			);
		}
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('application/x-prepper-boundary', JSON.stringify(boundary));
		event.dataTransfer.setData('text/plain', String(boundary.page));
		setDraggedBoundary(boundary);
	}

	function handleBoundaryDragEnd() {
		setDraggedBoundary(null);
		setActiveDropZone(null);
	}

	function getDraggedBoundary(event, pair) {
		if (draggedBoundary) {
			return draggedBoundary;
		}
		try {
			const encoded = event?.dataTransfer?.getData('application/x-prepper-boundary');
			if (encoded) {
				return JSON.parse(encoded);
			}
		}
		catch {
			// Fall back to the page number for browsers that strip custom data.
		}
		const page = Number(event?.dataTransfer?.getData('text/plain'));
		if (page === pair?.left?.endPage) {
			return { segmentId: pair.left.id, page, kind: 'end' };
		}
		if (page === pair?.right?.startPage) {
			return { segmentId: pair.right.id, page, kind: 'start' };
		}
		return null;
	}

	function handleBoundaryDragOver(event, pair) {
		const payload = boundaryAdjustPayload(pair, getDraggedBoundary(event, pair));
		if (!payload) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		event.dataTransfer.dropEffect = 'move';
		setActiveDropZone(pair.key);
	}

	function handleBoundaryDrop(event, pair) {
		const payload = boundaryAdjustPayload(pair, getDraggedBoundary(event, pair));
		if (!payload) {
			return;
		}
		event.preventDefault();
		event.stopPropagation();
		clearTransientFocus();
		setDraggedBoundary(null);
		setActiveDropZone(null);
		emitAction('prepper:adjustSegmentBoundary', payload);
	}

	function handleBoundaryMove(pair, boundary) {
		clearTransientFocus();
		const payload = boundaryAdjustPayload(pair, boundary);
		if (!payload) {
			return;
		}
		emitAction('prepper:adjustSegmentBoundary', payload);
	}

	function getSegmentDropPair(segment) {
		if (!draggedBoundary) {
			return null;
		}
		const pair = draggedBoundary.kind === 'start'
			? boundaryPairs.find(candidate => candidate.right.id === draggedBoundary.segmentId && candidate.left.id === segment.id)
			: boundaryPairs.find(candidate => candidate.left.id === draggedBoundary.segmentId && candidate.right.id === segment.id);
		return boundaryAdjustPayload(pair, draggedBoundary) ? pair : null;
	}

	function renderThumbnail(page, muted = false, boundary = null, removed = false, boundaryAction = null, onBoundaryMove) {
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
				draggable={!!boundary}
				dragging={draggedBoundary?.segmentId === boundary?.segmentId && draggedBoundary?.page === boundary?.page}
				dragTitle={boundary ? l10n.getString('prepper-drag-boundary') : ''}
				onDragStart={boundary ? event => handleBoundaryDragStart(event, boundary) : undefined}
				onDragEnd={boundary ? handleBoundaryDragEnd : undefined}
				boundaryAction={boundaryAction}
				onBoundaryMove={onBoundaryMove}
				removed={removed}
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
				{isEditableSegment(segment) && (
					<>
						<button type="button" onClick={() => emitAction('prepper:openSegmentDocument', payload)}>{l10n.getString('prepper-open-document')}</button>
						<button type="button" onClick={() => emitAction('prepper:editSegmentRange', payload)}>{l10n.getString('prepper-edit-range')}</button>
						<button type="button" onClick={() => emitAction('prepper:editMetadata', payload)}>{l10n.getString('prepper-edit-metadata')}</button>
						<button type="button" onClick={() => emitAction(ready ? 'prepper:undoValidateDocument' : 'prepper:validateDocument', payload)}>
							{ready ? l10n.getString('prepper-unvalidate') : l10n.getString('prepper-validate')}
						</button>
						<button type="button" onClick={() => emitAction('prepper:removeSegmentDocument', payload)}>{l10n.getString('prepper-remove-document')}</button>
						<button type="button" onClick={() => emitAction('prepper:deleteSegment', payload)}>{l10n.getString('prepper-unassign-pages')}</button>
					</>
				)}
				{segment.segmentState === 'removed' && (
					<div className="prepper-segments-menu__empty">{l10n.getString('prepper-removed-document')}</div>
				)}
			</div>
		);
	}

	function renderSegment(segment) {
		let status = getSegmentStatus(segment, l10n);
		let meta = [
			pageRange(segment.startPage, segment.endPage, l10n),
			segment.versionLabel,
			segment.segmentState === 'removed' ? getExcludedReasonLabel(segment.excludedReason, l10n) : null,
		].filter(Boolean).join(' · ');
		const movement = segmentBoundaryMeta.get(segment.id) || { canMoveStart: false, canMoveEnd: false };
		const incomingPair = boundaryPairs.find(pair => pair.right.id === segment.id);
		const outgoingPair = boundaryPairs.find(pair => pair.left.id === segment.id);
		const dropPair = getSegmentDropPair(segment);
		const editable = isEditableSegment(segment);
		const isRemoved = segment.segmentState === 'removed';
		const isSuperseded = segment.segmentState === 'superseded';
		return (
			<section
				key={segment.id}
				data-segment-id={segment.id}
				className={cx('prepper-segments-section', `tone-${status.tone}`, {
					'is-inactive': isRemoved,
					'is-superseded': isSuperseded,
					'is-highlighted': highlightedSegmentId === segment.id,
					'is-boundary-drop-target': activeDropZone === dropPair?.key,
				})}
				onDragOver={dropPair ? event => handleBoundaryDragOver(event, dropPair) : undefined}
				onDragEnter={dropPair ? event => handleBoundaryDragOver(event, dropPair) : undefined}
				onDrop={dropPair ? event => handleBoundaryDrop(event, dropPair) : undefined}
			>
				<header className="prepper-segments-section-header">
					<div className="prepper-segments-section-heading">
						<div className="prepper-segments-section-title-row">
							<span className={cx('prepper-segments-status-icon', `tone-${status.tone}`)} title={status.label}>{status.icon}</span>
							<div className="prepper-segments-section-title">{segment.title}</div>
							{isRemoved && (
								<span className="prepper-segments-section-badge is-removed">{l10n.getString('prepper-removed')}</span>
							)}
							{isSuperseded && (
								<span className="prepper-segments-section-badge is-superseded">{l10n.getString('prepper-superseded')}</span>
							)}
						</div>
						<div className="prepper-segments-section-meta">
							<span>{meta}</span>
						</div>
						<div className={cx('prepper-segments-section-status', `tone-${status.tone}`)}>{status.label}</div>
						{segment.attentionMessage && (
							<div className="prepper-segments-section-attention">{segment.attentionMessage}</div>
						)}
					</div>
				{(editable || isRemoved) && (
					<div className="prepper-segments-section-actions">
						<button
							type="button"
							className="toolbar-button"
							 title={l10n.getString('prepper-document-actions')}
							 aria-label={l10n.getString('prepper-document-actions')}
							onClick={() => setOpenMenuId(openMenuId === segment.id ? null : segment.id)}
						><IconOptions/></button>
						{renderSegmentMenu(segment)}
					</div>
				)}
				</header>
				<div className="prepper-segments-thumbnails">
					{pagesForRange(segment.startPage, segment.endPage, pageCount).map((page) => {
						let boundary = null;
						if (editable && page === segment.startPage && movement.canMoveStart) {
							boundary = { segmentId: segment.id, page, kind: 'start' };
						}
						else if (editable && page === segment.endPage && movement.canMoveEnd) {
							boundary = { segmentId: segment.id, page, kind: 'end' };
						}
						const boundaryAction = boundary?.kind === 'start'
							? { direction: 'up', label: l10n.getString('prepper-move-page-up') }
							: boundary?.kind === 'end'
								? { direction: 'down', label: l10n.getString('prepper-move-page-down') }
								: null;
						const boundaryPair = boundary?.kind === 'start' ? incomingPair : outgoingPair;
						return renderThumbnail(
							page,
							false,
							boundary,
							isRemoved,
							boundaryAction,
							boundary ? () => handleBoundaryMove(boundaryPair, boundary) : undefined,
						);
					})}
				</div>
			</section>
		);
	}

	function renderBoundaryDropZone(pair) {
		const boundary = draggedBoundary;
		const payload = boundaryAdjustPayload(pair, boundary);
		const isEligible = Boolean(payload);
		const isActive = activeDropZone === pair.key;
		const moveLabel = boundary?.segmentId === pair.right.id
			? l10n.getString('prepper-drop-add-page', { page: boundary.page, document: pair.left.title })
			: boundary
				? l10n.getString('prepper-drop-move-page', { page: boundary.page, document: pair.right.title })
				: '';
		return (
			<div
				key={`drop:${pair.key}`}
				className={cx('prepper-segments-boundary-dropzone', {
					'is-eligible': isEligible,
					'is-active': isActive,
				})}
				onDragOver={event => handleBoundaryDragOver(event, pair)}
				onDragEnter={event => handleBoundaryDragOver(event, pair)}
				onDragLeave={() => {
					if (activeDropZone === pair.key) {
						setActiveDropZone(null);
					}
				}}
				onDrop={event => handleBoundaryDrop(event, pair)}
				aria-hidden="true"
			>
				<div className="prepper-segments-boundary-dropzone-line" />
				{isEligible && <div className="prepper-segments-boundary-dropzone-label">{moveLabel}</div>}
			</div>
		);
	}

	function renderUnassignedRange(range) {
		let rangeId = `unassigned:${range.startPage}:${range.endPage}`;
		return (
			<section key={rangeId} className="prepper-segments-section is-unassigned">
				<header className="prepper-segments-section-header">
					<div className="prepper-segments-section-heading">
						<div className="prepper-segments-section-title">{pageRange(range.startPage, range.endPage, l10n)}</div>
						<div className="prepper-segments-section-meta">{l10n.getString('prepper-no-document-segment')}</div>
					</div>
					<button
						type="button"
						className="toolbar-button prepper-segments-add-button"
				title={l10n.getString('prepper-create-document')}
				aria-label={l10n.getString('prepper-create-document')}
						onClick={() => createDocumentFromRange(range)}
					><IconPlus/></button>
				</header>
				<div className="prepper-segments-thumbnails">
					{pagesForRange(range.startPage, range.endPage, pageCount).map(page => renderThumbnail(page, true))}
				</div>
			</section>
		);
	}

	function renderGroupedSegments(groupLabel, groupClassName, groupedSegments, allowDropZones = false) {
		if (!groupedSegments.length) {
			return null;
		}
		return (
			<div className={cx('prepper-segments-group', groupClassName)} key={groupLabel}>
				<div className="prepper-segments-group-title">{groupLabel}</div>
				{groupedSegments.flatMap((segment, index) => {
					const nodes = [renderSegment(segment)];
					const next = groupedSegments[index + 1];
					if (allowDropZones && next) {
						const pair = boundaryPairMap.get(boundaryPairKey(segment.id, next.id));
						if (pair) {
							nodes.push(renderBoundaryDropZone(pair));
						}
					}
					return nodes.filter(Boolean);
				})}
			</div>
		);
	}

	function renderUnassignedGroup() {
		if (!unassignedPageRanges.length) {
			return null;
		}
		return (
			<div className="prepper-segments-group prepper-segments-group-unassigned" key="unassigned-pages">
			<div className="prepper-segments-group-title">{l10n.getString('prepper-unassigned-pages')}</div>
				{unassignedPageRanges.map(range => renderUnassignedRange(range))}
			</div>
		);
	}

	return (
		<div id="prepperSegmentsView" className="thumbnails-view prepper-segments-view" role="tabpanel" aria-labelledby="viewPrepper-segments">
			<div className="prepper-segments-header">
					<div>
						<div className="prepper-segments-title">{l10n.getString('prepper-segmentation')}</div>
						<div className="prepper-segments-summary" aria-label={l10n.getString('prepper-segmentation-summary')}>
							<span className="prepper-segments-summary-item tone-success" title={l10n.getString('prepper-segment-reviewed', { count: reviewSummary.reviewed })}>
								<IconCheckCircle/>
								<span>{l10n.getString('prepper-segment-reviewed', { count: reviewSummary.reviewed })}</span>
							</span>
							<span className="prepper-segments-summary-item tone-neutral" title={l10n.getString('prepper-segment-unreviewed', { count: reviewSummary.unreviewed })}>
								<IconCircle/>
								<span>{l10n.getString('prepper-segment-unreviewed', { count: reviewSummary.unreviewed })}</span>
							</span>
							<span className="prepper-segments-summary-item tone-warning" title={l10n.getString('prepper-segment-needs-attention', { count: reviewSummary.needsAttention })}>
								<IconWarningCircle/>
								<span>{l10n.getString('prepper-segment-needs-attention', { count: reviewSummary.needsAttention })}</span>
							</span>
						</div>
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
				aria-label={l10n.getString('prepper-segments')}
				aria-activedescendant={`prepper_segment_thumbnail_${(selectedPages[selectedPages.length - 1] || 1) - 1}`}
				aria-multiselectable="true"
			>
				{renderGroupedSegments(l10n.getString('prepper-documents'), 'prepper-segments-group-documents', activeSegments, true)}
				{renderGroupedSegments(l10n.getString('prepper-removed-documents'), 'prepper-segments-group-removed', removedSegments)}
				{renderGroupedSegments(l10n.getString('prepper-superseded-documents'), 'prepper-segments-group-superseded', supersededSegments)}
				{renderUnassignedGroup()}
				{!segments.length && !unassignedPageRanges.length &&
					<div className="prepper-reader-sidebar-placeholder">
						<div className="prepper-reader-sidebar-placeholder-title">{l10n.getString('prepper-no-document-segments')}</div>
						<div className="prepper-reader-sidebar-placeholder-text">{l10n.getString('prepper-create-documents-from-pages')}</div>
					</div>
				}
			</div>
		</div>
	);
}

export default PrepperSegmentsView;
