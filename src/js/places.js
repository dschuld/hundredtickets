/* 
 * Copyright 2016 schuldd.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
/**
 * @fileoverview This file implements the functionality for loading and displaying places from an 
 * external data source.
 * @author davidschuld@gmail.com (David Schuld)
 */


var s11 = s11 || {};
s11.data = s11.data || {};
s11.ui = s11.ui || {};


var places_PLUGIN_ID = "places";

var checkIfVisible = function (data, place, zoomJson) {
    if (data.map.getZoom() <= zoomJson.max && data.map.getZoom() >= zoomJson.min) {
        place.getMarker().setMap(data.map);
    } else {
        place.getMarker().setMap(null);
    }
};



var configureVisibility = function (zoom, place, data) {

    var zoomJson = {
        max: zoom.max ? zoom.max : 100,
        min: zoom.min ? zoom.min : -1
    };
    data.factory.addEventListener(data.map, 'zoom_changed', function () {
        checkIfVisible(data, place, zoomJson);
    });

    checkIfVisible(data, place, zoomJson);

};

var addPlace = function (item, data) {
    var position = data.factory.createLatLng(item.location.coordinates[1], item.location.coordinates[0]);
    var place = s11.geomodel.Place.createFromData(item.name, data.source.iconUrl(item.icon), position);
    place.setMap(data.map);

    if (item.zoom) {
        configureVisibility(item.zoom, place, data);
    }

    place.setInfoWindowContentProvider(s11.ui.getContentProvider(item.content, item.name, data.wpApi));
    data.factory.addEventListener(place.getMarker(), 'click', s11.ui.InfoWindow.show);
    data.trip.addPlaces(place);
};

s11.pluginLoader.addPlugin(places_PLUGIN_ID, function (data) {
    data.source.load('places', function (places) {
        places.forEach(function (item) {
            addPlace(item, data);
        });
        s11.pluginLoader.onLoad(places_PLUGIN_ID, true);
    }, function () {
        s11.pluginLoader.onLoad(places_PLUGIN_ID, false);
    });
});
