import {
	HOST_SOURCE,
	HOST_TO_READER,
	READER_SOURCE,
	READER_TO_HOST,
} from '../../reader-bridge/src/index';

const iframe = document.getElementById('reader-frame');
const logElement = document.getElementById('event-log');
const statusElement = document.getElementById('status');

const samplePDFURL = 'http://localhost:3000/admissions/adm_123/documents/doc_102/render.pdf';

let readerReady = false;
let initSent = false;
let embeddedOrigin = new URL(iframe.src, window.location.href).origin;
let annotations = [];

function logEvent(message, payload) {
	let line = document.createElement('pre');
	line.textContent = payload ? `${message}\n${JSON.stringify(payload, null, 2)}` : message;
	logElement.prepend(line);
}

function postToReader(type, payload = {}) {
	if (!iframe.contentWindow) {
		return;
	}

	iframe.contentWindow.postMessage({
		source: HOST_SOURCE,
		type,
		payload,
	}, embeddedOrigin);
}

function mergeAnnotations(changedAnnotations) {
	let annotationMap = new Map(annotations.map(annotation => [annotation.id, annotation]));
	for (let annotation of changedAnnotations) {
		annotationMap.set(annotation.id, annotation);
	}
	annotations = Array.from(annotationMap.values());
}

function removeAnnotations(ids) {
	annotations = annotations.filter(annotation => !ids.includes(annotation.id));
}

function initializeReader() {
	if (initSent) {
		return;
	}
	initSent = true;
	postToReader(HOST_TO_READER.INIT, {
		type: 'pdf',
		data: {
			url: samplePDFURL,
		},
		annotations,
		readOnly: false,
		authorName: 'Vue Host Demo',
		showAnnotations: true,
		loggedIn: true,
		title: 'Admissions PDF',
	});
	statusElement.textContent = 'Initializing embedded reader';
}

window.addEventListener('message', (event) => {
	let { data } = event;
	if (!data || data.source !== READER_SOURCE || typeof data.type !== 'string') {
		return;
	}

	if (event.origin) {
		embeddedOrigin = event.origin;
	}

	logEvent(data.type, data.payload);

	if (data.type === READER_TO_HOST.READY && !readerReady) {
		readerReady = true;
		initializeReader();
	}
	else if (data.type === READER_TO_HOST.INITIALIZED) {
		statusElement.textContent = 'Embedded reader ready';
	}
	else if (data.type === READER_TO_HOST.SAVE_ANNOTATIONS) {
		let changedAnnotations = data.payload.annotations || [];
		mergeAnnotations(changedAnnotations);
		postToReader(HOST_TO_READER.SET_ANNOTATIONS, { annotations: changedAnnotations });
		statusElement.textContent = `Stored ${annotations.length} annotations externally`;
	}
	else if (data.type === READER_TO_HOST.DELETE_ANNOTATIONS) {
		let ids = data.payload.ids || [];
		removeAnnotations(ids);
		postToReader(HOST_TO_READER.UNSET_ANNOTATIONS, { ids });
		statusElement.textContent = `Stored ${annotations.length} annotations externally`;
	}
	else if (data.type === READER_TO_HOST.ERROR) {
		statusElement.textContent = `Reader error: ${data.payload.message}`;
	}
});

document.getElementById('reload').addEventListener('click', () => {
	iframe.src = `embedded-reader.html?parentOrigin=${encodeURIComponent(window.location.origin)}`;
	readerReady = false;
	initSent = false;
	statusElement.textContent = 'Reloading embedded reader';
});

document.getElementById('toggle-read-only').addEventListener('click', () => {
	let current = document.body.dataset.readOnly === 'true';
	let next = !current;
	document.body.dataset.readOnly = String(next);
	postToReader(HOST_TO_READER.SET_READ_ONLY, { readOnly: next });
	statusElement.textContent = next ? 'Reader switched to read-only' : 'Reader switched to editable';
});

document.getElementById('load-sample').addEventListener('click', () => {
	postToReader(HOST_TO_READER.NAVIGATE, {
		location: {
			pageIndex: 0,
		},
	});
	statusElement.textContent = 'Navigated to first page';
});

iframe.addEventListener('load', () => {
	if (!readerReady) {
		initializeReader();
	}
});
