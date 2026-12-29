# hundredtickets
hundredtickets is a modular Javascript application that lets you create online maps with rich content. It has a modularized, plugin-based architecture that can easily be extended with new components. It uses minimal external dependencies and is implemented with backend services running in the cloud.

The app lets you 
- Show geographical features such as routes, regions and places on the map
- Connect these features to external data sources to show additional information, such as displaying a YouTube video when clicking on a place icon
- Connect the application to a Wordpress blog and assign blog entries to your map features - Show your blog post excerpts on the map when you click a place or route
- Access your Flickr account from the app and show geotagged photos at the point they were taken

[twentythirteen-hundredtickets](https://github.com/dschuld/twentythirteen-hundredtickets) embeds this app into a Wordpress theme that lets you link the blog posts to the map's content. This theme is used to run hundredtickets.net. 

## Status
The map is a finished, historical project. It reads its data from static files and needs no backend services:

- `data/places.json` and `data/routes.json`: exported from AWS DynamoDB in December 2026
- `data/photos.json`: written by `fetch-photos.js` in [hundredtickets-dev-env](https://github.com/dschuld/hundredtickets-dev-env)
- `icons/`: the original map icons

The location indicator ("Find me") was removed.

## Build
Run `npm install` and `npm run build` in `src`. The result is in `dist`. Set the environment variable `MAPBOX_KEY` to use the custom map style. The static export of the whole blog is described in [hundredtickets-dev-env](https://github.com/dschuld/hundredtickets-dev-env).

## Dependencies
hundredtickets depends on
- [JQuery](http://jquery.com/)
- [Marker Clusterer](https://github.com/googlemaps/js-marker-clusterer)

## License
hundredtickets is [Apache 2.0](LICENSE) licensed.
