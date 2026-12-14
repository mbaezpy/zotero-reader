import React from 'react';
import { useLocalization } from '@fluent/react';
import cx from 'classnames';
import { ANNOTATION_COLORS } from '../../defines';
import ViewPopup from './common/view-popup';
import CustomSections from '../common/custom-sections';

import { IconColor16 } from '../common/icons';

import IconHighlight from '../../../../res/icons/16/annotate-highlight.svg';
import IconUnderline from '../../../../res/icons/16/annotate-underline.svg';

function SelectionPopup(props) {
	const { l10n } = useLocalization();

	function handleColorPick(color) {
		let type = props.textSelectionAnnotationMode;
		props.onAddAnnotation({ ...props.params.annotation, type, color });
	}

	function handleAddToNote() {
		props.onAddToNote([props.params.annotation]);
	}

	function handleReportQualityIssue() {
		let annotation = props.params.annotation;
		props.onPrepperAction?.({
			id: 'report-quality-issue-selection',
			label: l10n.getString('prepper-report-quality-issue'),
			event: 'prepper:reportQualityIssueFromAnnotation',
			payload: {
				anchorType: 'text',
				page: typeof annotation?.position?.pageIndex === 'number' ? annotation.position.pageIndex + 1 : undefined,
				documentPage: typeof annotation?.position?.pageIndex === 'number' ? annotation.position.pageIndex + 1 : undefined,
				textQuote: annotation?.text || undefined,
				zoteroAnnotation: annotation,
			},
		});
	}

	function handleSelectionAction(action) {
		const annotation = props.params.annotation;
		props.onPrepperAction?.({ ...action, payload: {
			anchorType: 'text',
			documentPage: typeof annotation?.position?.pageIndex === 'number' ? annotation.position.pageIndex + 1 : undefined,
			textQuote: annotation?.text,
			zoteroAnnotation: annotation,
		} });
	}

	return (
		<ViewPopup
			className="selection-popup"
			rect={props.params.rect}
			uniqueRef={{}}
			padding={20}
		>
			{!props.readOnly && (
				<React.Fragment>
					<div className="colors" data-tabstop={1}>
						{ANNOTATION_COLORS.map((color, index) => (<button
							key={index}
							tabIndex={-1}
							className="toolbar-button color-button"
							title={l10n.getString(color[0])}
							onClick={() => handleColorPick(color[1])}
						><IconColor16 color={color[1]}/></button>))}
					</div>
					<div className="tool-toggle" data-tabstop={1}>
						<button
							tabIndex={-1}
							className={cx('highlight', { active: props.textSelectionAnnotationMode === 'highlight' })}
							title={l10n.getString('reader-highlight-text')}
							onClick={() => props.onChangeTextSelectionAnnotationMode('highlight')}
						><IconHighlight/></button>
						<button
							tabIndex={-1}
							className={cx('underline', { active: props.textSelectionAnnotationMode === 'underline' })}
							title={l10n.getString('reader-underline-text')}
							onClick={() => props.onChangeTextSelectionAnnotationMode('underline')}
						><IconUnderline/></button>
					</div>
				</React.Fragment>
			)}
			{props.enableAddToNote &&
				<button className="toolbar-button wide-button" data-tabstop={1} onClick={handleAddToNote}>
					{l10n.getString('reader-add-to-note')}
				</button>}
			{props.enablePrepperQualityIssue &&
				<button className="toolbar-button wide-button" data-tabstop={1} onClick={handleReportQualityIssue}>
					{l10n.getString('prepper-report-quality-issue')}
				</button>}
			{(props.selectionActions || []).filter(action => !action.disabled && props.params.annotation?.text?.trim()).map(action => (
				<button key={action.id} className="toolbar-button wide-button" data-tabstop={1} onClick={() => handleSelectionAction(action)}>
					<IconHighlight />{action.label}
				</button>
			))}
			<CustomSections type="TextSelectionPopup" annotation={props.params.annotation}/>
		</ViewPopup>
	);
}

export default SelectionPopup;
