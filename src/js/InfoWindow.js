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

var s11 = s11 || {};
s11.ui = s11.ui || {};


var factory = s11.geomodel.getFactory();

var createInfoWindowContentString = function (heading, contentString) {

    return '<div id="iw-container">' +
            '<div class="iw-title">' + heading + '</div>' +
            '<div class="iw-content">' +
            contentString + '<p>' +
            '</div>' +
            '</div>';

};


s11.ui.getContentProvider = function (contentJson, name, wpApi) {
    if (!contentJson) {
        return s11.ui.NullContentProvider.create();
    }

    if (contentJson.blog) {
        return s11.ui.BlogExcerptContentProvider.create(wpApi, name, contentJson.blog);
    } else if (contentJson.image) {
        return s11.ui.ImageContentProvider.create(name, contentJson);
    } else if (contentJson.youtube) {
        return s11.ui.YoutubeContentProvider.create(name, contentJson.youtube);
    } else if (contentJson.text) {
        return s11.ui.TextContentProvider.create(name, contentJson.text);
    }
};

/**
 * A ContentProvider that does not show anything. No info window is shown when the component is clicked.
 */
s11.ui.NullContentProvider = function () {

    return {
        create: function () {
            return {
                getContent: function (callback) {
                    return;
                }
            };
        }
    };

}();                                                                                                                            

/**
 * A ContentProvider that shows some text in the info window.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
 */
s11.ui.TextContentProvider = function () {

    return {
        create: function (name, text) {
            return {
                getContent: function (callback) {
                    var contentString = createInfoWindowContentString(name, text);
                    callback(contentString);
                }
            };
        }
    };

}();

/**
 * A ContentProvider that shows an embedded Youtube video player. 
 */
s11.ui.YoutubeContentProvider = function () {
    
    return {
        create: function (name, link) {
            return {
                getContent: function (callback) {
                    var contentString = '<iframe id="ytplayer" type="text/html" height="270" width="480" src="https://www.youtube-nocookie.com/embed/' + link + '" frameborder="0" allowfullscreen></iframe>';
                    contentString = createInfoWindowContentString(name, contentString);
                    callback(contentString);
                }
            };
        }
    };

}();

/**
 * A ContentProvider that shows an image in the info window. The image URL is passed into the provider.
 */
s11.ui.ImageContentProvider = function () {

    var makeSourceLink = function (source) {
        if (source) {
            return '<a href="' + source + '">Photo</a>';
        } else {
            return '';
        }
    };

    var makeLicenseLink = function (licenseUrl, licenseName) {

        if (!licenseName) {
            return '';
        }

        var licenseString = " / ";
        if (licenseUrl) {
            licenseString += '<a href="' + licenseUrl + '">';
        }

        return licenseString + licenseName + '</a>';
    };

    var makeAttribution = function (contentJson) {

        if (!contentJson.author) {
            return '';
        }
        return  makeSourceLink(contentJson.source) + ' by ' + contentJson.author + ' ' + makeLicenseLink(contentJson.licenseUrl, contentJson.license);
    };

    return {
        create: function (name, contentJson) {
            return {
                getContent: function (callback) {
                    if (!contentJson.image) {
                        return;
                    }
                    var imageTag = '<img src="' + contentJson.image + '" height="auto" width="auto" />' + makeAttribution(contentJson);

                    var contentString = createInfoWindowContentString(name, imageTag);
                    callback(contentString);

                }
            };
        }
    };

}();


/**
 * A ContentProvider that shows an a post excerpt of a Wordpress post. I receives the slug identifiying the post, and 
 * an object encapsulating the Wordpress REST API access. The excerpt is shown in the info window, typically 
 * containing a "Read more..." link.
 */
s11.ui.BlogExcerptContentProvider = function () {


    return {
        create: function (wpApi, name, slug) {

            var cachedExcerpt;
            var getPost = function (slug, callback) {

                if (!cachedExcerpt) {
                    wpApi.getPost(slug, function (post) {
                        if (!post) {
                            callback("This blog post is not available.");
                            return;
                        }
                        cachedExcerpt = post.excerpt;
                        //Hand-written excerpts come without the link to the post
                        if (cachedExcerpt.indexOf('more-link') === -1) {
                            cachedExcerpt += '<p><a href="' + post.url + '" class="more-link">Continue reading</a></p>';
                        }
                        callback(cachedExcerpt);
                    });

                } else {
                    callback(cachedExcerpt);
                }
            };

            return {
                getContent: function (callback) {
                    if (!name) {
                        return;
                    }

                    getPost(slug, function (excerpt) {
                        var contentString = createInfoWindowContentString(name, excerpt);
                        callback(contentString);
                    });

                }
            };
        }
    };

}();

s11.ui.InfoWindow = function () {

    var infoWindow = factory.createInfoWindow();


    return {
        showFromEvent: function (e, map) {
            var x = e.pageX;
            var pos = factory.createLatLng(e.pageX, e.pageY);

            var point = s11.util.fromLatLngToPoint(pos, map);
            this.show({'latLng': point});

        },
        show: function (e) {

            var component = this;
            if (this.infoWindowContentProvider) {
                this.infoWindowContentProvider.getContent(function (content) {

                    if (content) {
                        infoWindow.setContent(content);
                        infoWindow.setPosition(e.latLng);
                        s11.tooltip.hide();
                        infoWindow.open(component.getMap());
                    }
                });

            }

        }
    };
}();


