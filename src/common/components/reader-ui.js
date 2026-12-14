import React, { Fragment, useState, useRef, useImperativeHandle } from 'react';
import { LocalizationProvider, ReactLocalization, useLocalization } from "@fluent/react";
import Toolbar from './toolbar';
import Sidebar from './sidebar/sidebar';
import SelectionPopup from './view-popup/selection-popup';
import FindPopup from './view-popup/find-popup';
import AnnotationPopup from './view-popup/annotation-popup';
import AnnotationsView from './sidebar/annotations-view';
import SidebarResizer from './sidebar/sidebar-resizer';
import SplitViewResizer from './split-view-resizer';
import ThumbnailsView from './sidebar/thumbnails-view';
import PrepperSegmentsView from './sidebar/prepper-segments-view';
import PrepperIssuesView from './sidebar/prepper-issues-view';
import OutlineView from './sidebar/outline-view';
import OverlayPopup from './view-popup/overlay-popup';
import ContextMenu from './context-menu';
import LabelPopup from './modal-popup/label-popup';
import PasswordPopup from './modal-popup/password-popup';
import PrintPopup from './modal-popup/print-popup';
import AppearancePopup from "./modal-popup/appearance-popup";
import ThemePopup from './modal-popup/theme-popup';
import ReadAloudPopup from "./utility-popup/read-aloud-popup";
import ReadAloudAnnotationPopup from "./view-popup/overlay-popup/read-aloud-annotation-popup";
import ReadAloudFirstRunPopup from './modal-popup/read-aloud-first-run-popup';
import { bundle } from '../../fluent';

function View(props) {
	let { primary, state } = props;

	let name = primary ? 'primary' : 'secondary';

	function handleFindStateChange(params) {
		props.onChangeFindState(primary, params);
	}

	function handleFindNext() {
		props.onFindNext(primary);
	}

	function handleFindPrevious() {
		props.onFindPrevious(primary);
	}

	function handleOverlayPopupClose() {
		props.onCloseOverlayPopup(primary);
	}

	return (
		<div className={name + '-view'}>
			<div
				data-tabstop={1}
				tabIndex={-1}
				data-proxy={`#${name}-view > iframe`}
				style={{ position: 'absolute' }}
			/>
			{state[name + 'ViewSelectionPopup'] && (!state.readOnly || state.enableAddToNote || state.prepperContext?.enabled === true) &&
				<SelectionPopup
					params={state[name + 'ViewSelectionPopup']}
					readOnly={state.readOnly}
					textSelectionAnnotationMode={state.textSelectionAnnotationMode}
					enableAddToNote={state.enableAddToNote}
					enablePrepperQualityIssue={state.prepperContext?.enabled === true}
					selectionActions={state.prepperContext?.enabled === true ? state.prepperContext.selectionActions : []}
					onAddToNote={props.onAddToNote}
					onAddAnnotation={props.onAddAnnotation}
					onPrepperAction={props.onPrepperAction}
					onChangeTextSelectionAnnotationMode={props.onChangeTextSelectionAnnotationMode}
				/>
			}
			{state[name + 'ViewAnnotationPopup']
				&& (
					(!state.sidebarOpen || state.sidebarView !== 'annotations')
					&& state.annotations.find(x => x.id === state[name + 'ViewAnnotationPopup'].annotation.id)
				)
				&& <AnnotationPopup
					type={props.type}
					readOnly={state.readOnly}
					params={state[name + 'ViewAnnotationPopup']}
					annotation={state.annotations.find(x => x.id === state[name + 'ViewAnnotationPopup'].annotation.id)}
					onChange={(annotation) => props.onUpdateAnnotations([annotation])}
					onDragStart={() => {}}
					onOpenTagsPopup={props.onOpenTagsPopup}
					onOpenPageLabelPopup={props.onOpenPageLabelPopup}
					onOpenAnnotationContextMenu={props.onOpenAnnotationContextMenu}
					onSetDataTransferAnnotations={props.onSetDataTransferAnnotations}
				/>}
			{state[name + 'ViewOverlayPopup'] &&
				<OverlayPopup
					params={state[name + 'ViewOverlayPopup']}
					onOpenLink={props.onOpenLink}
					onNavigate={props.onNavigate}
					onClose={handleOverlayPopupClose}
				/>
			}
			{state[name + 'ViewFindState'].popupOpen &&
				<FindPopup
					params={state[name + 'ViewFindState']}
					onChange={handleFindStateChange}
					onFindNext={handleFindNext}
					onFindPrevious={handleFindPrevious}
					onAddAnnotation={props.onAddAnnotation}
					tools={props.tools}
				/>
			}
		</div>
	);
}

function getSourceDocumentNavigation(state, pageIndex) {
	if (state.prepperContext?.enabled !== true || state.prepperContext.openContext !== 'sources') {
		return null;
	}

	const documents = (state.prepperContext.segments || [])
		.filter(segment => segment?.segmentState !== 'removed'
			&& segment?.segmentState !== 'superseded'
			&& segment?.segmentState !== 'unassigned')
		.sort((left, right) => left.startPage - right.startPage);
	if (!documents.length) return null;

	let currentIndex = documents.findIndex(segment =>
		pageIndex + 1 >= segment.startPage && pageIndex + 1 <= segment.endPage
	);
	if (currentIndex < 0) {
		currentIndex = documents.reduce((index, segment, candidateIndex) =>
			segment.startPage <= pageIndex + 1 ? candidateIndex : index, -1);
		if (currentIndex < 0) currentIndex = 0;
	}

	const current = documents[currentIndex];
	return {
		currentIndex,
		total: documents.length,
		title: state.prepperContext.documentNavigationTitle
			|| `${current.title || current.documentLabel || ''}`,
		canNavigateToPrevious: currentIndex > 0,
		canNavigateToNext: currentIndex < documents.length - 1,
	};
}

const ReaderUIInner = React.forwardRef((props, ref) => {
	let { l10n } = useLocalization();
	let [state, setState] = useState(props.state);
	let sidebarRef = useRef();
	let annotationsViewRef = useRef();

	useImperativeHandle(ref, () => ({
		setState,
		sidebarScrollAnnotationIntoView: (id) => annotationsViewRef.current?.scrollAnnotationIntoView(id),
		sidebarEditAnnotationText: (id) => annotationsViewRef.current?.editAnnotationText(id),
	}));

	let findState = state.primary ? state.primaryViewFindState : state.secondaryViewFindState;
	let viewStats = state.primary ? state.primaryViewStats : state.secondaryViewStats;
	let documentNavigation = getSourceDocumentNavigation(state, viewStats.pageIndex || 0);

	let stackedView = state.bottomPlaceholderHeight !== null;
	let showContextPaneToggle = state.showContextPaneToggle && (stackedView || !state.contextPaneOpen);

	return (
		<Fragment>
				<div>
					<Toolbar
						type={props.type}
						pageIndex={viewStats.pageIndex || 0}
						pageLabel={viewStats.pageLabel || ''}
						pagesCount={viewStats.pagesCount || 0}
						documentNavigation={documentNavigation}
						usePhysicalPageNumbers={viewStats.usePhysicalPageNumbers}
						percentage={viewStats.percentage || ''}
						sidebarOpen={state.sidebarOpen}
						enableZoomOut={viewStats.canZoomOut}
						enableZoomIn={viewStats.canZoomIn}
						enableZoomReset={viewStats.canZoomReset}
						enableNavigateBack={viewStats.canNavigateBack}
						enableNavigateToPreviousPage={viewStats.canNavigateToPreviousPage}
						enableNavigateToNextPage={viewStats.canNavigateToNextPage}
						readingModeEnabled={viewStats.readingModeEnabled}
						appearancePopup={state.appearancePopup}
						readAloudState={state.readAloudState}
						findPopupOpen={findState.popupOpen}
						themes={state.themes}
						onChangeTheme={props.onChangeTheme}
						tool={state.tool}
						readOnly={state.readOnly}
						stackedView={stackedView}
						showContextPaneToggle={showContextPaneToggle}
						showReadAloudToggle={props.enableReadAloud}
						onToggleSidebar={props.onToggleSidebar}
						onZoomIn={props.onZoomIn}
						onZoomOut={props.onZoomOut}
						onZoomReset={props.onZoomReset}
						onNavigateBack={props.onNavigateBack}
						onNavigateToPreviousPage={props.onNavigateToPreviousPage}
						onNavigateToNextPage={props.onNavigateToNextPage}
						onNavigateToPreviousDocument={props.onNavigateToPreviousDocument}
						onNavigateToNextDocument={props.onNavigateToNextDocument}
						onChangePageNumber={props.onChangePageNumber}
						onChangePageIndex={props.onChangePageIndex}
						onChangeTool={props.onChangeTool}
						onOpenColorContextMenu={props.onOpenColorContextMenu}
						onToggleAppearancePopup={props.onToggleAppearancePopup}
						onChangeReadAloudState={props.onChangeReadAloudState}
						onSetReadAloudVoice={props.onSetReadAloudVoice}
					onToggleReadAloud={props.onToggleReadAloud}
					onToggleFind={props.onToggleFind}
					onToggleContextPane={props.onToggleContextPane}
					supportedAnnotationTypes={state.supportedAnnotationTypes}
					/>
					<div>
						{state.sidebarOpen === true &&
							<Sidebar
								type={props.type}
								view={state.sidebarView}
								filter={state.filter}
								outline={state.outline}
								outlineQuery={state.outlineQuery}
								onUpdateOutline={props.onUpdateOutline}
								onUpdateOutlineQuery={props.onUpdateOutlineQuery}
								onChangeView={props.onChangeSidebarView}
								onChangeFilter={props.onChangeFilter}
								prepperContext={state.prepperContext}
								onPrepperAction={props.onPrepperAction}
								thumbnailsView={
									<ThumbnailsView
										pageLabels={state.pageLabels}
										thumbnails={state.thumbnails}
										currentPageIndex={viewStats.pageIndex || 0}
										onOpenThumbnailContextMenu={props.onOpenThumbnailContextMenu}
										onRenderThumbnails={props.onRenderThumbnails}
										onNavigate={props.onNavigate}
									/>
								}
								prepperSegmentsView={
										<PrepperSegmentsView
											pageLabels={state.pageLabels}
											thumbnails={state.thumbnails}
											currentPageIndex={viewStats.pageIndex || 0}
											sourcePageCount={state.prepperContext?.sourcePageCount}
											focusedSegmentId={state.prepperContext?.focusedSegmentId}
											focusedSegmentRequestKey={state.prepperContext?.focusedSegmentRequestKey}
											segments={state.prepperContext?.segments || []}
											unassignedPageRanges={state.prepperContext?.unassignedPageRanges || []}
											activeSidebarView={state.sidebarView}
										onRenderThumbnails={props.onRenderThumbnails}
										onNavigate={props.onNavigate}
										onPrepperAction={props.onPrepperAction}
									/>
								}
								prepperIssuesView={
									<PrepperIssuesView
										annotations={state.prepperContext?.annotations || []}
									issues={state.prepperContext?.qualityFindings || []}
									isSourceReader={state.prepperContext?.resourceKind === 'source'}
									segments={state.prepperContext?.segments || []}
										layerSettings={state.prepperContext?.issueLayerSettings || {}}
										selectedQualityIssueId={state.prepperContext?.selectedQualityIssueId}
										onNavigate={props.onNavigate}
										onSelectAnnotations={props.onSelectAnnotations}
										onPrepperAction={props.onPrepperAction}
									/>
								}
								annotationsView={
									<AnnotationsView
										ref={annotationsViewRef}
										type={props.type}
										readOnly={state.readOnly}
										filter={state.filter}
										annotations={state.annotations}
										selectedIDs={state.selectedAnnotationIDs}
										authorName="test"
										onSelectAnnotations={props.onSelectAnnotations}
										onUpdateAnnotations={props.onUpdateAnnotations}
										onSetDataTransferAnnotations={props.onSetDataTransferAnnotations}
										onOpenTagsPopup={props.onOpenTagsPopup}
										onOpenPageLabelPopup={props.onOpenPageLabelPopup}
										onOpenAnnotationContextMenu={props.onOpenAnnotationContextMenu}
										onOpenSelectorContextMenu={props.onOpenSelectorContextMenu}
										onChangeFilter={props.onChangeFilter}
									/>
								}
								outlineView={
									<OutlineView
										outline={state.outline}
										currentOutlinePath={viewStats.outlinePath}
										onNavigate={props.onNavigate}
										onOpenLink={props.onOpenLink}
										onUpdate={props.onUpdateOutline}
									/>
								}
							/>
						}

					</div>
					{state.sidebarOpen === true && <SidebarResizer onResize={props.onResizeSidebar}/>}
				</div>
				<div className="split-view">
					<View {...props} primary={true} state={state}/>
					<SplitViewResizer onResize={props.onResizeSplitView}/>
					{state.splitType && <View {...props} primary={false} state={state} />}
				</div>
				{state.prepperIssueRegionMode &&
					<div className="prepper-reader-region-prompt">
					<span>{l10n.getString('prepper-draw-to-report')}</span>
						<button
							type="button"
							onClick={() => props.onPrepperAction?.({
								id: 'cancel-report-issue',
								label: l10n.getString('prepper-cancel'),
								event: 'prepper:cancelReportIssue',
							})}
						>
							{l10n.getString('prepper-cancel')}
						</button>
					</div>}
				{state.contextMenu && <ContextMenu params={state.contextMenu} onClose={props.onCloseContextMenu}/>}
				{state.labelPopup && <LabelPopup params={state.labelPopup} onUpdateAnnotations={props.onUpdateAnnotations} onClose={props.onCloseLabelPopup}/>}
				{state.passwordPopup && <PasswordPopup params={state.passwordPopup} onEnterPassword={props.onEnterPassword}/>}
				{state.printPopup && <PrintPopup params={state.printPopup}/>}
				{state.errorMessage && <div className="error-bar" tabIndex={-1}>{state.errorMessage}</div>}
				{state.appearancePopup && (
					// We always read the primaryViewState, but we write both view states
					<AppearancePopup
						customThemes={state.customThemes}
						colorScheme={state.colorScheme}
						lightTheme={state.lightTheme}
						darkTheme={state.darkTheme}
						splitType={state.splitType}
						viewStats={viewStats}
						onChangeSplitType={props.onChangeSplitType}
						onChangeScrollMode={props.onChangeScrollMode}
						onChangeSpreadMode={props.onChangeSpreadMode}
						onChangeFlowMode={props.onChangeFlowMode}
						onChangeAppearance={props.onChangeAppearance}
						onChangeReadingModeEnabled={props.onChangeReadingModeEnabled}
						onAddTheme={props.onAddTheme}
						onChangeTheme={props.onChangeTheme}
						onOpenThemeContextMenu={props.onOpenThemeContextMenu}
						onClose={() => props.onToggleAppearancePopup(false)}
					/>
				)}
				{state.themePopup && (
					<ThemePopup
						params={state.themePopup}
						customThemes={state.customThemes}
						colorScheme={state.colorScheme}
						lightTheme={state.lightTheme}
						darkTheme={state.darkTheme}
						onSaveCustomThemes={props.onSaveCustomThemes}
						onClose={props.onCloseThemePopup}
					/>
				)}
				{props.enableReadAloud && state.readAloudState.popupOpen && state.readAloudState.lang && (
					!state.readAloudFirstRunPopup
						? <ReadAloudPopup
							params={state.readAloudState}
							persistedVoices={state.readAloudVoices}
							remoteInterface={props.readAloudRemoteInterface}
							title={state.title}
							loggedIn={state.loggedIn}
							onChange={props.onChangeReadAloudState}
							onSetVoice={props.onSetReadAloudVoice}
							onOpenVoicePreferences={props.onOpenVoicePreferences}
							onPurchaseCredits={props.onPurchaseReadAloudCredits}
							onLogIn={props.onLogIn}
							onAddAnnotation={props.onAddReadAloudAnnotation}
							onLockPosition={props.onLockReadAloudPosition}
						/>
						: <ReadAloudFirstRunPopup
							lang={state.readAloudState.lang}
							remoteInterface={props.readAloudRemoteInterface}
							loggedIn={state.loggedIn}
							onPurchaseCredits={props.onPurchaseReadAloudCredits}
							onCancel={() => props.onToggleReadAloud(false)}
							onLogIn={props.onLogIn}
							onDone={props.onSetReadAloudVoice}
						/>
				)}
				{state.readAloudState.annotationPopup && (
					<ReadAloudAnnotationPopup
						params={state.readAloudState.annotationPopup}
						onMove={props.onMoveReadAloudAnnotation}
						onDismiss={props.onDismissReadAloudAnnotationPopup}
						onOpenContextMenu={props.onOpenReadAloudAnnotationContextMenu}
					/>
				)}
				<div id="a11yAnnouncement" aria-live="polite"></div>
		</Fragment>
	);
});

const ReaderUIContent = React.forwardRef((props, ref) => {
	let innerRef = useRef();
	let [localization, setLocalization] = useState(() => new ReactLocalization([bundle]));
	let localeRef = useRef(props.state.locale);

	useImperativeHandle(ref, () => ({
		setState: (nextState) => {
			innerRef.current?.setState(nextState);
			if (nextState.locale !== localeRef.current) {
				localeRef.current = nextState.locale;
				setLocalization(new ReactLocalization([bundle]));
			}
		},
		sidebarScrollAnnotationIntoView: (id) => innerRef.current?.sidebarScrollAnnotationIntoView(id),
		sidebarEditAnnotationText: (id) => innerRef.current?.sidebarEditAnnotationText(id),
	}));

	return (
		<LocalizationProvider l10n={localization}>
			<ReaderUIInner {...props} ref={innerRef}/>
		</LocalizationProvider>
	);
});

const ReaderUI = ReaderUIContent;

export default ReaderUI;
