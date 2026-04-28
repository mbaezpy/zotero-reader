import Reader from './common/reader';
import zoteroFTL from '../locales/en-US/zotero.ftl';
import readerFTL from '../locales/en-US/reader.ftl';
import brandFTL from '../locales/en-US/brand.ftl';
import {
	HOST_SOURCE,
	HOST_TO_READER,
	createReaderMessage,
	isHostMessage,
	READER_PROTOCOL_VERSION,
	READER_SOURCE,
	READER_TO_HOST,
} from '../../reader-bridge/src/index';

const DEFAULT_PARENT_ORIGIN = '*';

let readerInstance = null;
let parentOrigin = DEFAULT_PARENT_ORIGIN;
let pendingMessages = [];
let currentSession = {
	admissionId: null,
	documentId: null,
};

function postToParent(type, payload = {}) {
	window.parent?.postMessage(createReaderMessage(type, payload), parentOrigin);
}

function mergeAnnotations(existingAnnotations, changedAnnotations) {
	let annotationMap = new Map(existingAnnotations.map(annotation => [annotation.id, annotation]));
	for (let annotation of changedAnnotations) {
		annotationMap.set(annotation.id, annotation);
	}
	return Array.from(annotationMap.values());
}

function createEmbeddedReader(options) {
	if (readerInstance) {
		throw new Error('Reader is already initialized');
	}

	let annotations = options.annotations || [];

	let reader = new Reader({
		...options,
		ftl: options.ftl || [zoteroFTL, readerFTL, brandFTL],
		annotations,
		onOpenContextMenu: (params) => {
			reader.openContextMenu(params);
		},
		onSaveAnnotations: async (changedAnnotations) => {
			annotations = mergeAnnotations(annotations, changedAnnotations);
			postToParent(READER_TO_HOST.SAVE_ANNOTATIONS, {
				documentId: currentSession.documentId,
				annotations: changedAnnotations,
			});
		},
		onDeleteAnnotations: (ids) => {
			annotations = annotations.filter(annotation => !ids.includes(annotation.id));
			postToParent(READER_TO_HOST.DELETE_ANNOTATIONS, {
				documentId: currentSession.documentId,
				ids,
			});
		},
		onChangeViewState: (state, primary) => {
			postToParent(READER_TO_HOST.VIEW_STATE_CHANGE, {
				documentId: currentSession.documentId,
				state,
				primary,
			});
		},
		onChangeSidebarWidth: (width) => {
			postToParent(READER_TO_HOST.SIDEBAR_WIDTH_CHANGE, { width });
		},
		onChangeSidebarView: (view) => {
			postToParent(READER_TO_HOST.SIDEBAR_VIEW_CHANGE, { view });
		},
		onToggleSidebar: (open) => {
			postToParent(READER_TO_HOST.SIDEBAR_TOGGLE, { open });
		},
		onOpenLink: (url) => {
			postToParent(READER_TO_HOST.OPEN_LINK, { url });
			window.open(url, /^(https?|file):\/\//.test(url) ? '_blank' : '_self');
		},
		onOpenTagsPopup: (annotationID, left, top) => {
			postToParent(READER_TO_HOST.OPEN_TAGS_POPUP, { annotationID, left, top });
		},
		onSetDataTransferAnnotations: () => {
			// Host integration point; left intentionally empty for embedded mode.
		},
		onAddToNote: () => {
			postToParent(READER_TO_HOST.ADD_TO_NOTE);
		},
		onConfirm: (title, text) => {
			postToParent(READER_TO_HOST.CONFIRM, { title, text });
			return window.confirm(text);
		},
	});

	window._reader = reader;
	readerInstance = reader;
	postToParent(READER_TO_HOST.INITIALIZED, {
		admissionId: currentSession.admissionId,
		documentId: currentSession.documentId,
	});
	return reader;
}

function handleInit(payload) {
	let documentData = payload.document || payload.data || {};
	let options = {
		...payload,
		data: {
			...documentData,
		},
		platform: 'web',
	};
	delete options.document;
	currentSession = {
		admissionId: payload.admissionId || null,
		documentId: payload.documentId || null,
	};

	createEmbeddedReader(options);

	for (let message of pendingMessages) {
		handleCommand(message);
	}
	pendingMessages = [];
}

function handleCommand({ type, payload }) {
	if (!readerInstance && type !== HOST_TO_READER.INIT) {
		pendingMessages.push({ type, payload });
		return;
	}

	if (type === HOST_TO_READER.INIT) {
		handleInit(payload);
		return;
	}

	if (type === HOST_TO_READER.SET_ANNOTATIONS) {
		readerInstance.setAnnotations(payload.annotations || []);
	}
	else if (type === HOST_TO_READER.UNSET_ANNOTATIONS) {
		readerInstance.unsetAnnotations(payload.ids || []);
	}
	else if (type === HOST_TO_READER.SET_READ_ONLY) {
		readerInstance.setReadOnly(!!payload.readOnly);
	}
	else if (type === HOST_TO_READER.NAVIGATE) {
		readerInstance.navigate(payload.location);
	}
	else if (type === HOST_TO_READER.SET_TOOL) {
		readerInstance.setTool(payload.tool);
	}
}

function bootstrapFromQuery() {
	let urlParams = new URLSearchParams(window.location.search);
	let type = urlParams.get('type');
	let url = urlParams.get('url');
	let configuredParentOrigin = urlParams.get('parentOrigin');

	if (configuredParentOrigin) {
		parentOrigin = configuredParentOrigin;
	}
	else if (document.referrer) {
		parentOrigin = new URL(document.referrer).origin;
	}

	if (!type || !url) {
		return;
	}

	handleInit({
		type,
		data: { url },
		annotations: [],
		readOnly: false,
		authorName: '',
		showAnnotations: true,
		loggedIn: true,
		title: urlParams.get('title') || 'Embedded Reader',
	});
}

window.addEventListener('message', (event) => {
	let { data } = event;
	if (!isHostMessage(data)) {
		return;
	}

	if (parentOrigin === DEFAULT_PARENT_ORIGIN && event.origin) {
		parentOrigin = event.origin;
	}

	try {
		handleCommand(data);
	}
	catch (error) {
		postToParent(READER_TO_HOST.ERROR, {
			message: error.message,
			documentId: currentSession.documentId,
		});
	}
});

window.createEmbeddedReader = createEmbeddedReader;
window.embeddedReaderProtocol = {
	source: READER_SOURCE,
	version: READER_PROTOCOL_VERSION,
};

postToParent(READER_TO_HOST.READY);
bootstrapFromQuery();
