/* 查看 */
import { 
    List as ListDHX, 
    Layout as LayoutDHX,
    Window as WindowDHX
} from "dhx-suite-package";
import {
    ajax as AjaxDHX,
} from "dhx-suite-package";

import { LayoutLookup } from "../LookupManager/layoutLookup";
import { marked } from "marked";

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
        // layoutRank
        this.layoutRank = this.layoutRank_create()
        // listRankComprehensive
        this.listRankComprehensive = this.listRankComprehensive_create()
        this.listRankComprehensive_reload()
        this.listRankComprehensive_event()
        // listRankCite
        this.listRankCite = this.listRankCite_create()
        this.listRankCite_reload()
        this.listRankCite_event()
        // listRankComment
        this.listRankComment = this.listRankComment_create()
        this.listRankComment_reload()
        this.listRankComment_event()
        // listRankLike
        this.listRankLike = this.listRankLike_create()
        this.listRankLike_reload()
        this.listRankLike_event()
        
        this.layoutRank.getCell("rank_full").attach(this.listRankComprehensive);
        this.layoutRank.getCell("rank_cite").attach(this.listRankCite);
        this.layoutRank.getCell("rank_comment").attach(this.listRankComment);
        this.layoutRank.getCell("rank_like").attach(this.listRankLike);

        this.layoutArticleLookup = LayoutLookup.layoutArticleLookup_create()
        return this.layoutRank;
    },
    reload(){
        this.listRankComprehensive_reload()
        this.listRankCite_reload()
        this.listRankComment_reload()
        this.listRankLike_reload()
    },
    layoutRank_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    header: "排行榜Top10",
                    id: "rank",
                    type: "wide",
                    height: "content",
                    resizable: true,
                    rows: [
                        {
                            type: "line",
                            cols: [
                                {
                                    header: "综合",
                                    id: "rank_full",
                                    height: "content",
                                },
                                {
                                    header: "引用量",
                                    id: "rank_cite",
                                },
                            ]
                        },
                        {
                            type: "line",
                            cols: [
                                {
                                    header: "评论量",
                                    id: "rank_comment",
                                },
                                {
                                    header: "点赞量",
                                    id: "rank_like",
                                }
                            ]
                        }
                    ]
                },
                {
                    id: "lookup_body",
                    rows: [
                        {
                            id: "description",
                            height: "50",
                        },
                        {
                            id: "lookup_content",
                            resizable: true,
                            cols: [
                                {
                                    id: "html", 
                                    padding: 20,
                                },
                                {
                                    id: "lookup_righttool", 
                                    width:"content", 
                                }
                            ]
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    listRankComprehensive_create() {
        var mylist = new ListDHX(null, {
            template: templateQuestions
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankComprehensive_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive"})
        .then(function(res){
            that.listRankComprehensive.data.parse(res.data)
        })
    },
    listRankComprehensive_event(){
        var that = this;
        this.listRankComprehensive.events.on("doubleClick", function (id) {
            var title = "综合排序第 " + id; // 应该改成标题
            if(that.windowArticleLookup != undefined){
                that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(that.layoutArticleLookup, id);
            that.windowArticleLookup.attach(that.layoutArticleLookup);
            that.windowArticleLookup.show();
        });
    },

    listRankCite_create() {
        var mylist = new ListDHX(null, {
            template: templateQuestions
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankCite_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive"})
        .then(function(res){
            that.listRankCite.data.parse(res.data)
        })
    },
    listRankCite_event(){
        var that = this;
        this.listRankCite.events.on("doubleClick", function (id) {
            var title = "引用量第 "+ id; // 应该改成标题
            if(that.windowArticleLookup != undefined){
                that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(that.layoutArticleLookup, id);
            that.windowArticleLookup.attach(that.layoutArticleLookup);
            that.windowArticleLookup.show();
        });
    },
    listRankComment_create() {
        var mylist = new ListDHX(null, {
            template: templateQuestions
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankComment_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive"})
        .then(function(res){
            that.listRankComment.data.parse(res.data)
        })
    },
    listRankComment_event(){
        var that = this;
        this.listRankComment.events.on("doubleClick", function (id) {
            var title = "评论量第 " + id; // 应该改成标题
            if(that.windowArticleLookup != undefined){
                that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(that.layoutArticleLookup, id);
            that.windowArticleLookup.attach(that.layoutArticleLookup);
            that.windowArticleLookup.show();
        });
    },
    listRankLike_create() {
        var mylist = new ListDHX(null, {
            template: templateQuestions
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankLike_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive"})
        .then(function(res){
            that.listRankLike.data.parse(res.data)
        })
    },
    listRankLike_event(){
        var that = this;
        this.listRankLike.events.on("doubleClick", function (id) {
            var title = "点赞量第 " + id; // 应该改成标题
            if(that.windowArticleLookup != undefined){
                that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(that.layoutArticleLookup, id);
            that.windowArticleLookup.attach(that.layoutArticleLookup);
            that.windowArticleLookup.show();
        });
    },
    windowArticleLookup_create(title){
        var mywindow = new WindowDHX({
            width: document.body.clientWidth * 0.8,
            height: document.body.clientHeight * 0.9,
            title: title,
            id: "submit_window",
            closable: true,
            movable: true,
            resizable: true,
            viewportOverflow:true
        });
        mywindow.scrollView.config.enable = true;
        return mywindow;
    },
    reloadDetail: function (object, id) {
        object.getCell("html").attachHTML("");
        var selectedQuestion = id;
        var desHTML = "<div>" + selectedQuestion + " TODO </div>";
        object.getCell("description").attachHTML(desHTML);
        var content = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            content = res.data["content"] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
})


export{
    LayoutRank
}