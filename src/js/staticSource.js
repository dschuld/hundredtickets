/* 
 * Copyright 2026 schuldd.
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
 * @fileoverview Loads the map data (places, routes, photos) from static JSON files. The data used to live in Google 
 * Fusion Tables and AWS DynamoDB; it was exported once and never changes.
 * @author davidschuld@gmail.com (David Schuld)
 */
var s11 = s11 || {};
s11.data = s11.data || {};

/**
 * @param {String} dataUrl Folder that contains the JSON files, with trailing slash
 * @param {String} iconUrl Folder that contains the map icons, with trailing slash
 * @constructor
 */
s11.data.StaticSource = function (dataUrl, iconUrl) {

    this.load = function (name, callback, onError) {
        $.getJSON(dataUrl + name + '.json', callback).fail(function (xhr, status) {
            log("Could not load " + name + ".json: " + status);
            if (onError) {
                onError();
            }
        });
    };

    this.iconUrl = function (fileName) {
        return iconUrl + fileName;
    };
};
