/* 
 * Copyright 2015 schuldd.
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

//Global variables
var map;
var trip = new s11.geomodel.Trip();
var s11 = s11 || {};
var factory = s11.geomodel.getFactory();
var wpdata = wpdata || {};

var tripOptions;


$(document).ready(function () {
    readOptions();
});

function centerMap(lat, lng) {
    map.setCenter(factory.createLatLng(lat, lng));
}

function readOptions() {


    var optionsUrl = wpdata.tripOptionsUrl ? wpdata.tripOptionsUrl : '../dist/tripOptions.json';

    var styleUrl = wpdata.mapStyleUrl ? wpdata.mapStyleUrl : '../config/mapStyle.json';

    $.getJSON(optionsUrl, function (optionsJson) {
        tripOptions = optionsJson;

        $.getJSON(styleUrl, function (styleJson) {
            initialize(styleJson);
        });



    });
}

function initialize(mapStyle) {

    focusser = s11.geomodel.getFocusser();



    map = factory.createMap(tripOptions.initCenter[1], tripOptions.initCenter[0], tripOptions.initZoom, 'googleMap', tripOptions.mapboxKey, tripOptions.mapboxStyle, mapStyle);


    useCustomTilesIfAvailable();

    factory.addEventListener(map, 'click', function (e) {
        toGeoJsonTextFromLatLng(e.latLng);
    });


    //TODO to focus mode plugin
    //Unfocus if zoomed out far enough
    factory.addEventListener(map, 'zoom_changed', function () {
        log("zoom: " + map.getZoom());
        if (map.getZoom() < focusser.get('focusZoom')) {
            var currentFocussedPart = focusser.get('part');
            if (currentFocussedPart) {
                currentFocussedPart.setVisible(true);
            }
            focusser.set('part', null);
        }
    });


    var controls = new s11.controls.ControlsContainer(map);

    var wpApi = new s11.wpapi.WordpressConnector(wpdata.wpBaseUrl || '', wpdata.excerptsUrl || '../data/excerpts.json');
    var globalData = {
        "map": map,
        "trip": trip,
        "factory": factory,
        "tripOptions": tripOptions,
        "log": function (message) {
            log(message);
        },
        "controls": controls,
        "wpApi": wpApi,
        "source": new s11.data.StaticSource(wpdata.mapDataUrl || '../data/', wpdata.mapIconUrl || '../icons/')
    };


    s11.pluginLoader.init(globalData);

    if (tripOptions.debugWindow) {
        $('#debug-window').html("<textarea id='debug' readonly='true'>").show();
    }

}

/**
 * Switches from the styled Google terrain map to the custom Mapbox tiles, but only once a test tile has loaded. If 
 * the Mapbox style or key stops working, visitors keep the Google map instead of seeing an empty one.
 */
function useCustomTilesIfAvailable() {
    if (!tripOptions.mapboxKey) {
        return;
    }
    var probe = new Image();
    probe.onload = function () {
        map.setMapTypeId(s11.util.MapTypeId.MAPBOX_CUST_OUT);
    };
    probe.src = map.mapTypes.get(s11.util.MapTypeId.MAPBOX_CUST_OUT).getTileUrl({x: 0, y: 0}, 0);
}

s11.tooltip = function () {

    var showFlag = false;

    var createDelayedShow = function (text) {
        return function (e) {
            if (!delay) {
                var delay = 0;
            }

            showFlag = true;

            setTimeout(function () {
                if (!showFlag) {
                    delayFlag = true;
                    return;
                }
                var tt = $('#gm-style-tt');
                tt = tt.html(createTooltipContent(text)).css({
                    'left': e.pageX + 10,
                    'top': e.pageY + 10
                });
                tt.show();
            }, 1000);

        };
    };

    return {
        showOnMapPosition: function (pos, name, offset) {
            var point = s11.util.fromLatLngToPoint(pos, map);
            var tt = $('#gm-style-tt');
            tt = tt.html(createTooltipContent(name)).css({
                'left': point.x + 10,
                'top': point.y - offset
            });
            tt.show();

        },
        showFromEvent: function (text) {

            return createDelayedShow(text);

        },
        hide: function () {
            showFlag = false;
            $('#gm-style-tt').hide();
        }
    };

}();


var createTooltipContent = function (text) {
    return  '<div id="tooltip-content">' + text + '</div>';
};






function toGeoJsonTextFromLatLng(pos) {
    var json = '{"type":"Point","coordinates":[' + pos.lng() + ',' + pos.lat() + ']}';
    log(json);
    return json;
}

function toGeoJsonText(place) {
    var pos = place.getPosition();
    var json = '{"type":"Point","coordinates":[' + pos.lng() + ',' + pos.lat() + ']}';

    return json;
}


var logBuffer = "";
function log(message) {
    var debug = $('#debug');

    if (debug.length === 0) {
        logBuffer += message + "\n";
    } else {

        if (logBuffer) {
            debug.append(logBuffer);
            logBuffer = null;
        }
        debug.val(message + "\n" + debug.val());
    }
    console.log(message);
}

