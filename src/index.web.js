import Reader from './common/reader';
import zoteroFTL from '../locales/en-US/zotero.ftl';
import readerFTL from '../locales/en-US/reader.ftl';
import brandFTL from '../locales/en-US/brand.ftl';
import zoteroDeFTL from '../locales/de/zotero.ftl';
import readerDeFTL from '../locales/de/reader.ftl';
import prepperEnFTL from './locales/en-US/prepper.ftl';
import prepperDeFTL from './locales/de/prepper.ftl';
import readerDeOverridesFTL from './locales/de/reader-overrides.ftl';

function getLocaleResources(locale) {
	return locale === 'de'
		? [zoteroDeFTL, readerDeFTL, brandFTL, readerDeOverridesFTL, prepperDeFTL]
		: [zoteroFTL, readerFTL, brandFTL, prepperEnFTL];
}

window.createReader = (options) => {
	if (window._reader) {
		throw new Error('Reader is already initialized');
	}
	options.platform = 'web';
	options.ftl = options.ftl || getLocaleResources(options.locale);
	if (window.frameElement) {
		// This fix is needed for epubs to work in web-library. Otherwise instanceof
		// inside epubjs code check fails (window.Uint8Array != window.top.Uint8Array)
		// and epubs are not loaded.
		window.ArrayBuffer = window.top.ArrayBuffer;
	}
	let reader = new Reader({
		onOpenContextMenu: (params) => {
			reader.openContextMenu(params);
		},
		...options,
	});
	window._reader = reader;
	return reader;
};
