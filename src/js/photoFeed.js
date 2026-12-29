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
 * @fileoverview This file implements a functionality to access the public photo feed of a Flickr account. For each 
 * geotagged picture in the feed, a marker is shown on the map that shows a photo thumbnail on click.
 * @author davidschuld@gmail.com (David Schuld)
 */

var s11 = s11 || {};

var photoFeed_PLUGIN_ID = "photoFeed";

var photoFeedWindow = function () {

    return {
        show: function (pos, picture, flickrLink, map) {
            var point = s11.util.fromLatLngToPoint(pos, map);
            var tt = $('#photoFeed-window');
            tt = tt.html(createThumbnailHtml(picture, flickrLink)).css({
                'left': point.x,
                'top': point.y
            });
            tt.show();

        },
        hide: function () {
            $('#photoFeed-window').hide();
        }
    };

}();

var createThumbnailHtml = function (picture, flickrLink) {
    var imageString = '<a href="' + flickrLink + '"  target="_blank"><img src="' + picture + '" height="auto" width="auto" /></a>';

    var contentString =
            '<div >' + imageString + '</div>';

    return contentString;
};


var addPhoto = function (photo, appData) {
    var location = appData.factory.createLatLng(photo.lat, photo.lng);
    var marker = s11.geomodel.Place.createFromData("", appData.source.iconUrl('camera.png'), location).getMarker();

    appData.factory.addEventListener(marker, 'mouseout', function () {
        photoFeedWindow.hide();
    });
    appData.factory.addEventListener(marker, 'click', function () {
        window.open(photo.link);
    });
    appData.factory.addEventListener(marker, 'mouseover', function () {
        s11.tooltip.hide();
        photoFeedWindow.show(location, photo.picture, photo.link, appData.map);
    });

    return marker;
};

s11.pluginLoader.addPlugin(photoFeed_PLUGIN_ID, function (data) {

    data.source.load('photos', function (photos) {
        var markers = photos.map(function (photo) {
            return addPhoto(photo, data);
        });

        new MarkerClusterer(data.map, markers, {
            gridSize: 20,
            styles: [{
                    url: data.source.iconUrl('camera.png'),
                    width: 25,
                    height: 25,
                    textSize: 10
                }]
        });
        s11.pluginLoader.onLoad(photoFeed_PLUGIN_ID, true);
    }, function () {
        s11.pluginLoader.onLoad(photoFeed_PLUGIN_ID, false);
    });
});
