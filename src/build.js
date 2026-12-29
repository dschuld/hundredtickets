/*
 * Builds the map application into ../dist: one minified script, the stylesheet, the configuration, the map data and 
 * the icons. Run "npm install" and "npm run build" in this folder.
 */
const fs = require('fs');
const path = require('path');
const {minify} = require('terser');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

//The order matters: libraries first, plugins last
const SCRIPTS = [
    'libs/markerclusterer/markerclusterer_compiled.js',
    'pluginLoader.js', 'wpApi.js', 'staticSource.js', 'featurefactory.js', 'util.js', 'InfoWindow.js', 'geomodel.js',
    's11_controls.js', 's11.js',
    'photoFeed.js', 'places.js', 'routes.js', 'help-control.js'
];

(async function () {
    const source = SCRIPTS.map(function (file) {
        return fs.readFileSync(path.join(__dirname, 'js', file), 'utf8');
    }).join('\n;\n');
    const result = await minify(source, {format: {comments: false}});

    fs.mkdirSync(dist, {recursive: true});
    fs.writeFileSync(path.join(dist, 'all.js'), result.code);
    fs.copyFileSync(path.join(__dirname, 'maps-style.css'), path.join(dist, 'maps-style.css'));
    fs.copyFileSync(path.join(root, 'config', 'mapStyle.json'), path.join(dist, 'mapStyle.json'));
    //Without a key, the map uses the Google terrain tiles
    const options = JSON.parse(fs.readFileSync(path.join(root, 'config', 'tripOptions.json'), 'utf8'));
    options.mapboxKey = process.env.MAPBOX_KEY || '';
    fs.writeFileSync(path.join(dist, 'tripOptions.json'), JSON.stringify(options, null, 4));
    for (const folder of ['data', 'icons']) {
        fs.cpSync(path.join(root, folder), path.join(dist, folder), {recursive: true});
    }
})();
