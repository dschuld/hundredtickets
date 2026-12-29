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
 * @fileoverview This file connects to the Wordpress REST API.
 * @author davidschuld@gmail.com (David Schuld)
 */

var s11 = s11 || {};
s11.wpapi = s11.wpapi  || {};
/**
 * Provides the post previews that are shown on the map. The previews of all posts are in one static JSON file, 
 * because a static web host cannot answer queries such as "?slug=...". 
 * 
 * @param {String} baseUrl The URL of the blog, without trailing slash
 * @param {String} excerptsUrl The JSON file: {slug: {url: String, excerpt: String}}
 * @constructor 
 */
s11.wpapi.WordpressConnector = function (baseUrl, excerptsUrl) {

    var request;

    return {
        getBaseUrl: function() {
            return baseUrl;
        },
        /**
         * Passes the preview of the post with the given slug to the callback. The callback gets null if there is no 
         * such post.
         */        
        getPost: function (slug, callback) {
            request = request || $.getJSON(excerptsUrl);
            request.done(function (posts) {
                callback(posts[slug] || null);
            }).fail(function () {
                request = null;
                callback(null);
            });
        }
    };
};
