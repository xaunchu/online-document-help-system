/* 查看 */
import {
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { layoutAboutUs } from '../AboutUs/layoutAboutUs';
import { marked } from 'marked';

var LayoutDocsManager = ({
    layoutDocsManager: null,
    tabbarPart: null,
    layoutDocsOverview: null,
    layoutDocsSubmit: null,
    init() {
        // layoutDocs
        this.layoutDocsManager = this.layoutDocsManager_create();
        this.layoutDocsManager_event();
        this.layoutDocsManager_reload();
        return this.layoutDocsManager;
    },
    reload() {

    },
    layoutDocsManager_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    id: "tabbarPart",
                },
            ]
        });
        return mylayout;
    },
    layoutDocsManager_event() {

    },
    layoutDocsManager_reload() {
        this.tabbarPart = this.tabbarPart_create()
        this.tabbarPart_event()
        this.tabbarPart_reload()
        this.layoutDocsManager.getCell("tabbarPart").attach(this.tabbarPart)
    },
    tabbarPart_create() {
        var mytabbar = new TabbarDHX(null, {
            mode: "left",
            activeTab: "layoutDocsOverview",
            views: [
                { id: "layoutDocsOverview", tab: "简介" },
                { id: "layoutDocsSubmit", tab: "上传文件指导" },
                { id: "layoutDocsIllustrate", tab: "系统说明" },
                { id: "layoutDocsSupport", tab: "技术支持" },
                { id: "layoutDocsAboutUs", tab: "关于我们" },
            ]
        });
        return mytabbar;
    },
    tabbarPart_event() {

    },
    tabbarPart_reload() {
        this.layoutDocsOverview = this.layoutDocsOverview_create()
        this.layoutDocsOverview_event()
        this.layoutDocsOverview_reload()
        this.tabbarPart.getCell("layoutDocsOverview").attach(this.layoutDocsOverview);
        this.layoutDocsSubmit = this.layoutDocsSubmit_create()
        this.layoutDocsSubmit_event()
        this.layoutDocsSubmit_reload()
        this.tabbarPart.getCell("layoutDocsSubmit").attach(this.layoutDocsSubmit);
        this.tabbarPart.getCell("layoutDocsSupport").attachHTML("<div class='support'>csecnu@student.ecnu.edu.cn</div>");
        this.tabbarPart.getCell("layoutDocsAboutUs").attach(layoutAboutUs);
    },
    layoutDocsOverview_create() {
        var mylayout = new LayoutDHX(null, {
            cols: [{
                id: "htmlTheDocs",
                resizable: true,
                padding: 20,
            }]
        })
        return mylayout;
    },
    layoutDocsOverview_event() {

    },
    layoutDocsOverview_reload() {
        var that = this;
        var title = "<p>认识在线文档帮助系统</p>"
        var content = "<div> 在线文档帮助系统是一个无门槛的，人人都能上传文档的系统，你可以上传自己的文章用以供自己或他人查看，别人或许可从中得到帮助。"
        var fullHtml = "<div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div>"
        that.layoutDocsOverview.getCell("htmlTheDocs").attachHTML(fullHtml)
    },
    layoutDocsSubmit_create() {
        var mylayout = new LayoutDHX(null, {
            cols: [{
                id: "htmlTheDocs",
                resizable: true,
                padding: 20,
            }]
        })
        return mylayout;
    },
    layoutDocsSubmit_event() {

    },
    layoutDocsSubmit_reload() {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/HtmlTheArticle/action", { articleid: 14 })
            .then(function (res) {
                var title = res.data["title"]
                var content = res.data["content"]
                var fullHtml = "<div class='title'>" + marked.parse(title) + "</div>" +
                    "<div class='lookup'>" + marked.parse(content) + "</div>"
                that.layoutDocsSubmit.getCell("htmlTheDocs").attachHTML(fullHtml)
            })
            .catch(function (err) {
                console.log(err);
            });
    }
})

var layoutDocsManager = LayoutDocsManager.init();

export {
    layoutDocsManager
}
