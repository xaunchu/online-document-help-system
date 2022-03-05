/* 查看 */
import { ajax, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Tree as TreeDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Window as WindowDHX } from "dhx-suite-package";
import { Combobox as ComboboxDHX } from "dhx-suite-package";
import { Menu as MenuDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
} from "dhx-suite-package";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = true;
// scrollViewConfig.autoHide = false;

var docsFile = "./docs-copy/"
function templateQuestions(item) {
    var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
      " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
    var template = '<div class="list_item">';
    template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
    template = template + "</div>";
    return template;
}

var LayoutRank = ({
    layoutRank: null,
    listRankComprehensive: null,
    listRankCite: null,
    listRankComment: null,
    listRankLike: null,
    init(){
        // layout
        this.layoutRank = this.layoutRank_create()
        this.listRankComprehensive = this.listRankComprehensive_create()
        this.listRankComprehensive_reload()
        this.listRankComprehensive_event()

        this.listRankCite = this.listRankCite_create()
        this.listRankCite_reload()
        this.listRankCite_event()

        this.listRankComment = this.listRankComment_create()
        this.listRankComment_reload()
        this.listRankComment_event()

        this.listRankLike = this.listRankLike_create()
        this.listRankLike_reload()
        this.listRankLike_event()

        this.layoutRank.getCell("rank_full").attach(this.listRankComprehensive);
        this.layoutRank.getCell("rank_cite").attach(this.listRankCite);
        this.layoutRank.getCell("rank_comment").attach(this.listRankComment);
        this.layoutRank.getCell("rank_like").attach(this.listRankLike);

        return this.layoutRank;
    },
    layoutRank_create(){
        var mylayout = new LayoutDHX(null, {
            type: "space",
            cols:[
                {
                    header: "综合",
                    id: "rank_full",
                    height: "content",
                },
                {
                    header: "引用量",
                    id: "rank_cite",
                },
                {
                    header: "评论量",
                    id: "rank_comment",
                },
                {
                    header: "点赞量",
                    id: "rank_like",
                }
            ]
        });
        return mylayout;
    },
    listRankComprehensive_create() {
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            template: templateQuestions
        });
        return mylist;
    },
    listRankComprehensive_reload(){
        this.listRankComprehensive.data.load(docsFile + 'list.json');
    },
    listRankComprehensive_event(){
        var that = this;
        this.listRankComprehensive.events.on("click", function (id) {
            that.listRankComprehensive.setFocus(id);
        });
    },

    listRankCite_create() {
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            template: templateQuestions
        });
        return mylist;
    },
    listRankCite_reload(){
        this.listRankCite.data.load(docsFile + 'list.json');
    },
    listRankCite_event(){
        var that = this;
        this.listRankCite.events.on("click", function (id) {
            that.listRankCite.setFocus(id);
        });
    },
    listRankComment_create() {
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            template: templateQuestions
        });
        return mylist;
    },
    listRankComment_reload(){
        this.listRankComment.data.load(docsFile + 'list.json');
    },
    listRankComment_event(){
        var that = this;
        this.listRankComment.events.on("click", function (id) {
            that.listRankComment.setFocus(id);
        });
    },
    listRankLike_create() {
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            template: templateQuestions
        });
        return mylist;
    },
    listRankLike_reload(){
        this.listRankLike.data.load(docsFile + 'list.json');
    },
    listRankLike_event(){
        var that = this;
        this.listRankLike.events.on("click", function (id) {
            that.listRankLike.setFocus(id);
        });
    },
    
})


var layoutRank = LayoutRank.init()

export{
    layoutRank
}