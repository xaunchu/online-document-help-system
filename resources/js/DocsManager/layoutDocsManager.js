/* 查看 */
import {
    Layout as LayoutDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";

import { marked } from 'marked';

var LayoutDocsManager = ({
    layoutDocsManager: null,
    init(){
        // layoutDocs
        this.layoutDocsManager = this.layoutDocsManager_create();
        this.layoutDocsManager_event();
        this.layoutDocsManager_reload();
        return this.layoutDiscoveryManager;
    },
    reload(){

    },
    layoutDocsManager_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    id: "htmlTheArticle",
                    header: "提交引导",
                    width: "100%",
                    height: "100%",
                    resizable: true,
                    collapsable: true,
                    html: "sdasdadsd"
                },
            ]
        });
        return mylayout;
    },
    layoutDocsManager_event(){

    },
    layoutDocsManager_reload(){
        // var that = this;
        // AjaxDHX.get("/article", {articleid: 14})
        // .then(function (res) {
        //     var title = res.data["title"]
        //     var content = res.data["content"]
        //     var fullHtml =  "<div class='title'>" + marked.parse(title) + "</div>" +
        //     "<div class='lookup'>" + marked.parse(content) + "</div>"
        //     that.layoutDocsManager.getCell("htmlTheArticle").attachHTML(fullHtml)
        // })
        // .catch(function (err) {
        //     console.log(err);
        // });
    },
})

var layoutDocsManager = LayoutDocsManager.init();

export{
    layoutDocsManager
}
