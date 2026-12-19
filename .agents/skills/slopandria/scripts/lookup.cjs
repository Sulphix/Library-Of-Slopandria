'use strict';
// A user-level link and the repository skill both resolve to this checkout.
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(fs.realpathSync(__dirname),'../../../..');
require(path.join(root,'guides','lookup.cjs')).main(process.argv.slice(2));
