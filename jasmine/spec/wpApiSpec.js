/* 
 * Copyright 2017 david.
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
 * @fileoverview This tests the Wordpress post previews.
 * @author davidschuld@gmail.com (David Schuld)
 */

describe("Post previews", function () {
    var wpApi;
    var original;

    beforeEach(function () {
        original = $.getJSON;
        $.getJSON = function () {
            return $.Deferred().resolve({test: {url: "/test/", excerpt: "EXCERPT"}});
        };
        wpApi = new s11.wpapi.WordpressConnector("https://BASE-URL", "excerpts.json");
    });

    afterEach(function () {
        $.getJSON = original;
    });

    it("returns the preview of a post", function () {
        var post;
        wpApi.getPost("test", function (result) { post = result; });
        expect(post.excerpt).toEqual("EXCERPT");
    });

    it("returns null for an unknown post", function () {
        var post;
        wpApi.getPost("unknown", function (result) { post = result; });
        expect(post).toBeNull();
    });
});
