import test from 'node:test';import assert from 'node:assert/strict';import {logoFileError,MAX_LOGO_BYTES} from '../lib/logo-input';
test('browser logo checks retain the 2 MB boundary and accepted still-image types',()=>{
 for(const [name,type] of [['club.png','image/png'],['club.jpg','image/jpeg'],['club.webp','image/webp'],['club.JPEG','']])assert.equal(logoFileError({name,type,size:MAX_LOGO_BYTES}),null);
 assert.match(logoFileError({name:'too-big.png',type:'image/png',size:MAX_LOGO_BYTES+1})!,/2 MB/);
 assert.match(logoFileError({name:'empty.png',type:'image/png',size:0})!,/nonempty/);
 for(const [name,type] of [['club.svg','image/svg+xml'],['club.gif','image/gif'],['script.html',''],['fake.png','text/html']])assert.match(logoFileError({name,type,size:10})!,/PNG, JPEG, or WebP/);
});
