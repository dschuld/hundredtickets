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
 * @fileoverview This file implements the main functionality for loading and displaying routes from an 
 * external data source.
 * @author davidschuld@gmail.com (David Schuld)
 */

var s11 = s11 || {};

var routes_PLUGIN_ID = "routes";

s11.pluginLoader.addPlugin(routes_PLUGIN_ID, function (appData) {

    appData.source.load('routes', function (legs) {

        var routes = {};

        legs.forEach(function (item) {
            var route = routes[item.route];
            if (!route) {
                //A route has one color, which is the color of its first leg
                route = routes[item.route] = new s11.geomodel.Route(item.color);
                route.setMap(appData.map);
                appData.trip.addRoutes(route);
            }

            route.addLegFromEncodedPath(item.encoded, item.name);
            var leg = route.getLegs()[route.getLegs().length - 1];
            leg.infoWindowContentProvider = s11.ui.getContentProvider(item.content, item.name, appData.wpApi);
            appData.factory.addEventListener(leg, 'click', s11.ui.InfoWindow.show);
        });

        s11.pluginLoader.onLoad(routes_PLUGIN_ID, true);
    }, function () {
        s11.pluginLoader.onLoad(routes_PLUGIN_ID, false);
    });
});
