import React, { useState } from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';
import IconThumbnails from '../../../../res/icons/20/thumbnail.svg';
import IconAnnotations from '../../../../res/icons/20/annotation.svg';
import IconOutline from '../../../../res/icons/20/outline.svg';
import SearchBox from './search-box';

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

	function handleOutlineDoubleClick() {
		if (props.view !== 'outline' || props.outlineQuery !== '') {
			// Do nothing when in other views or under searching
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

					if (item.items?.length) {
						if (recursiveSearch(item.items, query).containActive) {
							item.expanded = true;
							containActive = true;
						}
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
			return {
				items: items,
				containActive: containActive
			};
		}
		props.onUpdateOutlineQuery(query);
		props.onUpdateOutline([...recursiveSearch(props.outline, query).items]);
	}

		function getPrepperViewIcon(view) {
			if (view.icon === 'issue' || view.icon === 'issues' || view.component === 'issues') {
				return <span className="prepper-reader-sidebar-view-letter" aria-hidden="true">!</span>;
			}
			if (view.icon === 'segments' || view.component === 'segments') {
				return <span className="prepper-reader-sidebar-view-letter" aria-hidden="true">S</span>;
			}
			return <span className="prepper-reader-sidebar-view-letter" aria-hidden="true">{(view.label || view.id || '?').slice(0, 1)}</span>;
		}

	function getPrepperButtonIcon(button) {
		let icon = button.icon || '';
			if (icon.includes('report') || icon.includes('issue')) {
				return '!';
			}
			if (icon.includes('edit') || icon.includes('metadata') || icon.includes('pencil')) {
				return 'E';
			}
			if (icon.includes('undo')) {
				return 'U';
			}
			if (icon.includes('source') || icon.includes('external') || icon.includes('open')) {
				return 'O';
			}
			if (icon.includes('link')) {
				return 'L';
			}
			if (icon.includes('review') || icon.includes('check')) {
				return 'V';
			}
			if (icon.includes('action') || icon.includes('more')) {
				return '...';
		}
		return (button.label || button.id || '?').slice(0, 1);
	}

	function handlePrepperAction(button) {
		if (!button || button.disabled) {
			return;
		}
		setPrepperOverflowOpen(false);
		props.onPrepperAction?.(button);
	}

	function renderPrepperView(view) {
		let label = view.label || view.id;
		let emptyText = view.emptyText || `${label} will appear here when available.`;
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

		return (
			<div id="sidebarContainer" className="sidebarOpen" role="application">
				{prepperEnabled && prepperContext.header &&
					<div className="prepper-reader-header">
						<div className="prepper-reader-header-icon" aria-hidden="true">
							{(prepperContext.header.icon || prepperContext.header.title || 'P').slice(0, 1)}
						</div>
						<div className="prepper-reader-header-text">
							<div className="prepper-reader-header-title">{prepperContext.header.title}</div>
							{prepperContext.header.subtitle &&
								<div className="prepper-reader-header-subtitle">{prepperContext.header.subtitle}</div>
							}
						</div>
						{prepperContext.header.status?.label &&
							<div className={cx('prepper-reader-header-status', `tone-${prepperContext.header.status.tone || 'neutral'}`)}>
								{prepperContext.header.status.label}
							</div>
						}
					</div>
				}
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
				{showPrepperToolbar &&
					<div className={cx('prepper-reader-sidebar-toolbar', `density-${toolbarConfig.density || 'compact'}`, { 'is-structured': hasStructuredToolbar })}>
						{mainPrepperAction &&
							<button
								type="button"
								className={cx(
									'prepper-reader-sidebar-toolbar-button prepper-reader-sidebar-toolbar-main',
									`tone-${mainPrepperAction.tone || 'primary'}`,
									`variant-${mainPrepperAction.variant || 'outlined'}`
								)}
								disabled={mainPrepperAction.disabled}
								title={mainPrepperAction.tooltip || mainPrepperAction.label}
								onClick={() => handlePrepperAction(mainPrepperAction)}
							>
								<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">{getPrepperButtonIcon(mainPrepperAction)}</span>
								<span className="prepper-reader-sidebar-toolbar-label">{mainPrepperAction.label}</span>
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
								aria-label={button.tooltip || button.label}
								title={button.tooltip || button.label}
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
							title={button.tooltip || button.label}
							onClick={() => handlePrepperAction(button)}
						>
							<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">{getPrepperButtonIcon(button)}</span>
							<span className="prepper-reader-sidebar-toolbar-label">{button.label}</span>
						</button>
					))}
						{overflowPrepperButtons.length > 0 &&
						<div className="prepper-reader-sidebar-toolbar-overflow">
							<button
								type="button"
								className="prepper-reader-sidebar-toolbar-button variant-text tone-default"
								aria-expanded={prepperOverflowOpen}
								onClick={() => setPrepperOverflowOpen(!prepperOverflowOpen)}
							>
								<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">...</span>
								<span className="prepper-reader-sidebar-toolbar-label">More</span>
							</button>
							{prepperOverflowOpen &&
								<div className="prepper-reader-sidebar-toolbar-menu">
									{overflowPrepperButtons.map(button => (
										<button
											key={button.id}
											type="button"
											disabled={button.disabled}
											title={button.tooltip || button.label}
											onClick={() => handlePrepperAction(button)}
										>
											{button.label}
										</button>
									))}
								</div>
						}
						{morePrepperActions.length > 0 &&
							<div className="prepper-reader-sidebar-toolbar-overflow">
								<button
									type="button"
									className="prepper-reader-sidebar-toolbar-button variant-text tone-default"
									aria-expanded={prepperOverflowOpen}
									onClick={() => setPrepperOverflowOpen(!prepperOverflowOpen)}
								>
									<span className="prepper-reader-sidebar-toolbar-icon" aria-hidden="true">...</span>
									<span className="prepper-reader-sidebar-toolbar-label">More</span>
								</button>
								{prepperOverflowOpen &&
									<div className="prepper-reader-sidebar-toolbar-menu">
										{morePrepperActions.map(button => (
											<button
												key={button.id}
												type="button"
												disabled={button.disabled}
												title={button.tooltip || button.label}
												onClick={() => handlePrepperAction(button)}
											>
												{button.label}
											</button>
										))}
									</div>
								}
							</div>
						}
					</div>
				}
				</div>
			}
		</div>
	);
}

export default Sidebar;
