const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { FluentBundle, FluentResource } = require('@fluent/bundle');

function loadBundle(locale) {
	const bundle = new FluentBundle(locale);
	const file = path.join(__dirname, '..', 'src', 'locales', locale, 'prepper.ftl');
	const errors = bundle.addResource(new FluentResource(fs.readFileSync(file, 'utf8')));
	assert.equal(errors.length, 0);
	return bundle;
}

function get(bundle, id, args) {
	const message = bundle.getMessage(id);
	assert.ok(message?.value, `Missing Fluent message: ${id}`);
	return bundle.formatPattern(message.value, args).replace(/[\u2068\u2069]/g, '');
}

test('Prepper Reader resources provide English and German interface copy', () => {
	const english = loadBundle('en-US');
	const german = loadBundle('de');

	assert.equal(get(english, 'prepper-segments'), 'Segments');
	assert.equal(get(german, 'prepper-segments'), 'Segmente');
	assert.equal(get(english, 'prepper-pages-selected', { count: 1 }), '1 page selected');
	assert.equal(get(english, 'prepper-pages-selected', { count: 2 }), '2 pages selected');
	assert.equal(get(german, 'prepper-pages-selected', { count: 2 }), '2 Seiten ausgewählt');
	assert.equal(get(german, 'prepper-create-request'), 'Anfrage erstellen');
});
