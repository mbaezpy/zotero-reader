import React, { useState } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';
import IconThumbnails from '../../../../res/icons/20/thumbnail.svg';
import IconAnnotations from '../../../../res/icons/20/annotation.svg';
import IconOutline from '../../../../res/icons/20/outline.svg';
import IconText from '../../../../res/icons/20/annotate-text.svg';
import IconOptions from '../../../../res/icons/20/options.svg';
import IconRevert from '../../../../res/icons/16/revert.svg';
import SearchBox from './search-box';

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

function IconClock() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5"/>
			<path d="M10 6.2v4.1l2.7 1.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
		</svg>
	);
}

function IconUpload() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M10 14.5V5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
			<path d="m6.8 8.7 3.2-3.2 3.2 3.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
			<path d="M4.5 14.5v1.2c0 .7.6 1.3 1.3 1.3h8.4c.7 0 1.3-.6 1.3-1.3v-1.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
		</svg>
	);
}

function IconExternalLink() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M8 5.5H5.5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
			<path d="M11 3.5h5.5V9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
			<path d="m9.5 10.5 6.6-6.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
		</svg>
	);
}

function IconDownload() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="M10 4.5v7.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
			<path d="m6.9 8.9 3.1 3.1 3.1-3.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
			<path d="M4.8 14.5h10.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
		</svg>
	);
}

function IconRequest() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			<path d="m3.2 9.6 12.8-5.2-3.9 11.2-2.5-3.1-3.4 2.7 1.2-4.2z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
		</svg>
	);
}

function IconSegments() {
	return (
		<svg viewBox="0 0 20 20" aria-hidden="true">
			{/* Top segment */}
			<path
				d="M5.2 0.6h9.6c1.35 0 2.45 1.1 2.45 2.45v2c0 1.35-1.1 2.45-2.45 2.45H5.2c-1.35 0-2.45-1.1-2.45-2.45v-2c0-1.35 1.1-2.45 2.45-2.45Z"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinejoin="round"
			/>
			<path
				d="M6.6 3.95h6.8"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinecap="round"
			/>

			{/* Cut line */}
			<path
				d="M2 10h16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinecap="round"
			/>

			{/* Bottom segment */}
			<path
				d="M5.2 12.9h9.6c1.35 0 2.45 1.1 2.45 2.45v1.2c0 1.3-1 2.35-2.2 2.35-.6 0-.9-.28-1.22-.58-.28-.26-.58-.54-1.13-.54s-.85.28-1.13.54c-.32.3-.62.58-1.22.58s-.9-.28-1.22-.58c-.28-.26-.58-.54-1.13-.54s-.85.28-1.13.54c-.32.3-.62.58-1.22.58-1.2 0-2.2-1.05-2.2-2.35v-1.2c0-1.35 1.1-2.45 2.45-2.45Z"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinejoin="round"
			/>
			<path
				d="M6.6 15.8h6.8"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.35"
				strokeLinecap="round"
			/>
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

function Sidebar(props) {
	let { l10n } = useLocalization();
	let [prepperOverflowOpen, setPrepperOverflowOpen] = useState(false);
	let prepperContext = props.prepperContext;
	let prepperEnabled = prepperContext?.enabled === true;
	let prepperViews = prepperEnabled
		? (prepperContext.sidebarViews || [])
			.filter(view => view && view.enabled !== false)
			.sort((a, b) => (a.order || 0) - (b.order || 0))
		: [];
	let toolbarConfig = prepperContext?.toolbar || {};
	let hasStructuredToolbar = !!(toolbarConfig.mainAction || toolbarConfig.secondaryActions || toolbarConfig.moreActions);
	let prepperToolbarButtons = prepperEnabled && !hasStructuredToolbar
		? (toolbarConfig.buttons || []).filter(button => button && !button.hidden)
		: [];
	let mainPrepperAction = prepperEnabled && hasStructuredToolbar && toolbarConfig.mainAction && !toolbarConfig.mainAction.hidden
		? toolbarConfig.mainAction
		: null;
	let secondaryPrepperActions = prepperEnabled && hasStructuredToolbar
		? (toolbarConfig.secondaryActions || []).filter(button => button && !button.hidden)
		: [];
	let morePrepperActions = prepperEnabled && hasStructuredToolbar
		? (toolbarConfig.moreActions || []).filter(button => button && !button.hidden)
		: [];
	let primaryPrepperButtons = prepperToolbarButtons.length > 3 ? prepperToolbarButtons.slice(0, 2) : prepperToolbarButtons;
	let overflowPrepperButtons = prepperToolbarButtons.length > 3 ? prepperToolbarButtons.slice(2) : [];
	let showPrepperToolbar = prepperToolbarButtons.length > 0 || mainPrepperAction || secondaryPrepperActions.length > 0 || morePrepperActions.length > 0;

	function getPrepperButtonLabel(button) {
		const keyById = {
			'validate-document': 'prepper-validate',
			'undo-validation': 'prepper-unvalidate',
			'edit-metadata': 'prepper-edit-metadata',
			'report-issue': 'prepper-report-issue',
			'download-document': 'prepper-download',
			'download-source': 'prepper-download',
			'open-source': 'prepper-open-source',
		'open-quality-complement': 'prepper-open-affected-document',
			'open-current-document': 'prepper-open-current-document',
			'create-request': 'prepper-create-request',
			'validate-all': 'prepper-validate-all',
			'open-affected-document': 'prepper-open-affected-document',
		};
		const key = keyById[button?.id];
		return key ? l10n.getString(key) : (button?.label || button?.id || '');
	}

	function getPrepperButtonTooltip(button) {
		if (button?.id === 'validate-all' && button?.disabled) {
			return l10n.getString('prepper-validate-all-unavailable');
		}
		if (button?.id === 'open-current-document' && button?.disabled) {
			return l10n.getString('prepper-unavailable-action');
		}
		return button?.tooltip || getPrepperButtonLabel(button);
	}

	function handleOutlineDoubleClick() {
		if (props.view !== 'outline' || props.outlineQuery !== '') {
			return;
		}

		function checkCollapsed(items) {
			var haveCollapsed = false;
			items.forEach((item) => {
				if (item.items?.length) {
					if (item.expanded === false || checkCollapsed(item.items)) {
						haveCollapsed = true;
					}
				}
			});
			return haveCollapsed;
		}

		function toggleCollapsed(items, value) {
			items.forEach((item) => {
				if (item.items?.length) {
					item.expanded = value;
					toggleCollapsed(item.items, value);
				}
			});
		}

		toggleCollapsed(props.outline, checkCollapsed(props.outline));
		props.onUpdateOutline([...props.outline]);
	}

	function handleSearchInput(query) {
		props.onChangeFilter({ ...props.filter, query });
	}

	function handleOutlineSearchInput(query) {
		function recursiveSearch(items, queryString) {
			let containActive = false;
			const isMatch = (sourceString) => {
				sourceString = sourceString.toLowerCase();
				queryString = queryString.toLowerCase();
				return sourceString.includes(queryString);
			};
			items.forEach((item) => {
				if (queryString == '') {
					if ('expandedBak' in item) {
						if (item.expandedBak !== undefined) {
							item.expanded = item.expandedBak;
						}
						else {
							delete item.expanded;
						}
					}
					delete item.matched;
					delete item.childMatched;
					delete item.expandedBak;

					if (item.items?.length && recursiveSearch(item.items, query).containActive) {
						item.expanded = true;
						containActive = true;
					}
					if (item.active) {
						containActive = true;
					}
				}
				else {
					item.matched = isMatch(item.title);
					item.childMatched = false;
					item.expandedBak = ('expandedBak' in item) ? item.expandedBak : item.expanded;
					if (item.items?.length) {
						delete item.expanded;
						recursiveSearch(item.items, query);
						item.items.forEach((iitem) => {
							if ((iitem.matched === true) || (iitem.childMatched === true)) {
								item.childMatched = true;
								item.expanded = true;
							}
						});
					}
				}
			});
			return { items, containActive };
		}
		props.onUpdateOutlineQuery(query);
		props.onUpdateOutline([...recursiveSearch(props.outline, query).items]);
	}

	function getPrepperViewIcon(view) {
		if (view.icon === 'issue' || view.icon === 'issues' || view.component === 'issues') {
			return <IconWarningCircle/>;
		}
		if (view.icon === 'segments' || view.component === 'segments') {
			return <IconSegments/>;
		}
		return <span className="prepper-reader-sidebar-view-letter" aria-hidden="true">{(view.label || view.id || '?').slice(0, 1)}</span>;
	}

	function getPrepperButtonIcon(button) {
		let icon = button.icon || '';
		if (icon.includes('report') || icon.includes('issue')) {
			return <IconWarningCircle/>;
		}
		if (icon.includes('add') || icon.includes('create') || icon.includes('plus')) {
			return <IconPlus/>;
		}
		if (icon.includes('edit') || icon.includes('metadata') || icon.includes('pencil')) {
			return <IconText/>;
		}
		if (icon.includes('undo')) {
			return <IconRevert/>;
		}
		if (icon.includes('source') || icon.includes('external') || icon.includes('open')) {
			return <IconExternalLink/>;
		}
		if (icon.includes('download')) {
			return <IconDownload/>;
		}
		if (icon.includes('request')) {
			return <IconRequest/>;
		}
		if (icon.includes('segment')) {
			return <IconSegments/>;
		}
		if (icon.includes('review') || icon.includes('check')) {
			return <IconCheckCircle/>;
		}
		if (icon.includes('action') || icon.includes('more')) {
			return <IconOptions/>;
		}
		return <span className="prepper-reader-sidebar-view-letter" aria-hidden="true">{(button.label || button.id || '?').slice(0, 1)}</span>;
	}

	function getPrepperHeaderStatusIcon(status) {
		if (!status?.label) {
			return null;
		}
		if (status.value === 'uploaded') {
			return <IconUpload/>;
		}
		if (status.value === 'processing') {
			return <IconClock/>;
		}
		let tone = status.tone || 'neutral';
		if (tone === 'success') {
			return <IconCheckCircle/>;
		}
		if (tone === 'warning' || tone === 'danger') {
			return <IconWarningCircle/>;
		}
		return <IconCircle/>;
	}

	function handlePrepperAction(button) {
		if (!button || button.disabled) {
			return;
		}
		setPrepperOverflowOpen(false);
		props.onPrepperAction?.(button);
	}

	function renderPrepperToolbar() {
		let isHeaderPlacement = toolbarConfig.placement === 'header';
		return (
			<div className={cx('prepper-reader-sidebar-toolbar', `density-${toolbarConfig.density || 'compact'}`, {
				'is-structured': hasStructuredToolbar,
				'is-header': isHeaderPlacement,
			})}>
				{mainPrepperAction &&
					<button
						type="button"
						className={cx(
							'prepper-reader-sidebar-toolbar-button prepper-reader-sidebar-toolbar-main',
							`tone-${mainPrepperAction.tone || 'primary'}`,
							`variant-${mainPrepperAction.variant || 'outlined'}`
						)}
						disabled={mainPrepperAction.disabled}
						title={getPrepperButtonTooltip(mainPrepperAction)}
						onClick={() => handlePrepperAction(mainPrepperAction)}
					>
						<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">{getPrepperButtonIcon(mainPrepperAction)}</span>
						<span className="prepper-reader-sidebar-toolbar-label">{getPrepperButtonLabel(mainPrepperAction)}</span>
					</button>
				}
				{secondaryPrepperActions.map(button => (
					<button
						key={button.id}
						type="button"
						className={cx(
							'prepper-reader-sidebar-toolbar-button prepper-reader-sidebar-toolbar-icon-button',
							`tone-${button.tone || 'default'}`,
							`variant-${button.variant || 'text'}`
						)}
						disabled={button.disabled}
						aria-label={getPrepperButtonTooltip(button)}
						title={getPrepperButtonTooltip(button)}
						onClick={() => handlePrepperAction(button)}
					>
						<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">{getPrepperButtonIcon(button)}</span>
					</button>
				))}
				{primaryPrepperButtons.map(button => (
					<button
						key={button.id}
						type="button"
						className={cx(
							'prepper-reader-sidebar-toolbar-button',
							`tone-${button.tone || 'default'}`,
							`variant-${button.variant || 'text'}`
						)}
						disabled={button.disabled}
						title={getPrepperButtonTooltip(button)}
						onClick={() => handlePrepperAction(button)}
					>
						<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">{getPrepperButtonIcon(button)}</span>
						<span className="prepper-reader-sidebar-toolbar-label">{getPrepperButtonLabel(button)}</span>
					</button>
				))}
				{renderMoreButton(hasStructuredToolbar ? morePrepperActions : overflowPrepperButtons)}
			</div>
		);
	}

	function renderPrepperView(view) {
		let label = view.component === 'segments' || view.id === 'segments'
			? l10n.getString('prepper-segments')
			: view.component === 'issues' || view.id === 'issues'
				? l10n.getString('prepper-issues')
				: (view.label || view.id);
		let emptyText = view.emptyText || `${label} will appear here when available.`;
		if (view.component === 'segments') {
			return (
				<div
					key={view.id}
					id={`prepperView-${view.id}`}
					className={cx('viewWrapper prepper-reader-sidebar-view', { hidden: props.view !== view.id })}
					role="tabpanel"
					aria-labelledby={`viewPrepper-${view.id}`}
				>
					{props.prepperSegmentsView}
				</div>
			);
		}
		if (view.component === 'issues') {
			return (
				<div
					key={view.id}
					id={`prepperView-${view.id}`}
					className={cx('viewWrapper prepper-reader-sidebar-view', { hidden: props.view !== view.id })}
					role="tabpanel"
					aria-labelledby={`viewPrepper-${view.id}`}
				>
					{props.prepperIssuesView}
				</div>
			);
		}
		return (
			<div
				key={view.id}
				id={`prepperView-${view.id}`}
				className={cx("viewWrapper prepper-reader-sidebar-view", { hidden: props.view !== view.id })}
				role="tabpanel"
				aria-labelledby={`viewPrepper-${view.id}`}
			>
				<div className="prepper-reader-sidebar-placeholder">
					<div className="prepper-reader-sidebar-placeholder-title">{label}</div>
					<div className="prepper-reader-sidebar-placeholder-text">{emptyText}</div>
				</div>
			</div>
		);
	}

	function renderMoreButton(buttons) {
		if (!buttons.length) {
			return null;
		}
		return (
			<div className="prepper-reader-sidebar-toolbar-overflow">
				<button
					type="button"
					className="prepper-reader-sidebar-toolbar-button prepper-reader-sidebar-toolbar-icon-button variant-text tone-default"
					aria-expanded={prepperOverflowOpen}
					aria-label={l10n.getString('prepper-more-actions')}
					title={l10n.getString('prepper-more-actions')}
					onClick={() => setPrepperOverflowOpen(!prepperOverflowOpen)}
				>
					<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true"><IconOptions/></span>
				</button>
				{prepperOverflowOpen &&
					<div className="prepper-reader-sidebar-toolbar-menu">
						{buttons.map(button => (
							<button
								key={button.id}
								type="button"
								disabled={button.disabled}
								title={getPrepperButtonTooltip(button)}
								onClick={() => handlePrepperAction(button)}
							>
								{getPrepperButtonLabel(button)}
							</button>
						))}
					</div>
				}
			</div>
		);
	}

	return (
		<div id="sidebarContainer" className="sidebarOpen" role="application">
				{prepperEnabled && prepperContext.header &&
					<div className="prepper-reader-header">
					<div className="prepper-reader-header-icon" aria-hidden="true">
						{(prepperContext.header.icon || prepperContext.header.title || 'P').slice(0, 1)}
					</div>
					<div className="prepper-reader-header-text">
						<div className="prepper-reader-header-title-row">
							<div className="prepper-reader-header-title">{prepperContext.header.title}</div>
							{prepperContext.header.status?.label &&
								<div
									className={cx('prepper-reader-header-status', `tone-${prepperContext.header.status.tone || 'neutral'}`)}
									title={prepperContext.header.status.tooltip || prepperContext.header.status.label}
									aria-label={prepperContext.header.status.tooltip || prepperContext.header.status.label}
								>
									{getPrepperHeaderStatusIcon(prepperContext.header.status)}
								</div>
							}
						</div>
						{prepperContext.header.subtitle &&
							<div className="prepper-reader-header-subtitle">{prepperContext.header.subtitle}</div>
						}
					</div>
					</div>
				}
				{showPrepperToolbar && toolbarConfig.placement === 'header' && renderPrepperToolbar()}
				<div className="sidebar-toolbar">
				<div className="start" data-tabstop={1} role="tablist">
					{props.type === 'pdf' &&
						<button
							id="viewThumbnail"
							className={cx('toolbar-button', { active: props.view === 'thumbnails' })}
							tabIndex={-1}
							title={l10n.getString('reader-show-thumbnails')}
							role="tab"
							aria-selected={props.view === 'thumbnails' }
							aria-controls="thumbnailsView"
							onClick={() => props.onChangeView('thumbnails')}
						><IconThumbnails/></button>
					}
					<button
						id="viewAnnotations"
						className={cx('toolbar-button', { active: props.view === 'annotations' })}
						tabIndex={-1}
						title={l10n.getString('reader-show-annotations')}
						role="tab"
						aria-selected={props.view === 'annotations' }
						aria-controls="annotationsView"
						onClick={() => props.onChangeView('annotations')}
					><IconAnnotations/></button>
					<button
						id="viewOutline"
						className={cx('toolbar-button', { active: props.view === 'outline' })}
						tabIndex={-1}
						title={l10n.getString('reader-show-outline')}
						role="tab"
						aria-selected={props.view === 'outline' }
						aria-controls="outlineView"
						onClick={() => props.onChangeView('outline')}
						onDoubleClick={handleOutlineDoubleClick}
					><IconOutline/></button>
					{prepperViews.length > 0 && <div className="divider prepper-reader-sidebar-divider"/>}
					{prepperViews.map(view => (
						<button
							key={view.id}
							id={`viewPrepper-${view.id}`}
							className={cx('toolbar-button prepper-reader-sidebar-view-button', { active: props.view === view.id })}
							tabIndex={-1}
							title={view.label}
							role="tab"
							aria-selected={props.view === view.id}
							aria-controls={`prepperView-${view.id}`}
							onClick={() => props.onChangeView(view.id)}
						>
							{getPrepperViewIcon(view)}
							{typeof view.badgeCount === 'number' && view.badgeCount > 0 &&
								<span className="prepper-reader-sidebar-badge">{view.badgeCount}</span>
							}
						</button>
					))}
				</div>
				<div className="end">
					{props.view === 'annotations' &&
						<SearchBox
							query={props.filter.query}
							onInput={handleSearchInput}
							placeholder={l10n.getString('reader-search-annotations')}
						/>
					}
					{props.view === 'outline' &&
						<SearchBox
							query={props.outlineQuery}
							onInput={handleOutlineSearchInput}
							placeholder={l10n.getString('reader-search-outline')}
						/>
					}
				</div>
			</div>
			<div id="sidebarContent" className="sidebar-content">
				<div className={cx("viewWrapper", { hidden: props.view !== 'thumbnails'})}>
					{props.thumbnailsView}
				</div>
				<div id="annotationsView" role="tabpanel" aria-labelledby="viewAnnotations" className={cx("viewWrapper", { hidden: props.view !== 'annotations'})}>
					{props.annotationsView}
				</div>
				<div className={cx("viewWrapper", { hidden: props.view !== 'outline'})} role="tabpanel">
					{props.outlineView}
				</div>
				{prepperViews.map(renderPrepperView)}
			</div>
				{showPrepperToolbar && toolbarConfig.placement !== 'header' && renderPrepperToolbar()}
			</div>
		);
	}

export default Sidebar;
