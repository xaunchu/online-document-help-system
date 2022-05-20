/* 我的文集 */
import 'default-passive-events';
import { DataCollection,
    Layout as LayoutDHX,
    TreeCollection,
    Toolbar as ToolbarDHX,
    Grid as GridDHX,
    Popup as PopupDHX,
    Sidebar as SidebarDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
import { layoutMineManager } from "./layoutMineManager";
import { layoutMineSubmit } from './layoutMineSubmit';
import { relativeTime, rTime } from "../kinghelpers";

var LayoutMineArticles = ({
    // 0
    layoutMineArticles: null,
    // 1
    toolbarMyarticles: null,
    datatoolbarMyarticles: new TreeCollection(),
    // 2
    gridMyarticles: null,
    datagridMyarticles: new DataCollection(),
    // 3
    sidebarArticletools: null,
    init(){
        // layoutMineArticles
        this.layoutMineArticles = this.layoutMineArticles_create()
        this.layoutMineArticles_event()
        this.layoutMineArticles_reload()
        return this.layoutMineArticles;
    },
    reload(){
        this.toolbarMyarticles_reload()
        this.gridMyarticles_reload()
    },
    layoutMineArticles_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    resizable: true,
                    header: "我的文章",
                    rows: [
                        {
                            id: "toolbarMyarticles"
                        },
                        {
                            id: "gridMyarticles"
                        }
                    ]
                },
                {
                    resizable: true,
                    cols: [
                        {
                            id: "htmlTheArticle",
                            padding: 20,
                        },
                        {
                            id: "sidebarArticletools",
                            width:"content",
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutMineArticles_event(){

    },
    layoutMineArticles_reload(){
        // toolbarMyarticles
        this.toolbarMyarticles = this.toolbarMyarticles_create()
        this.toolbarMyarticles_reload()
        this.toolbarMyarticles_event()
        this.layoutMineArticles.getCell("toolbarMyarticles").attach(this.toolbarMyarticles)
        // gridMyarticles
        this.gridMyarticles = this.gridMyarticles_create()
        this.gridMyarticles_reload()
        this.gridMyarticles_event()
        this.layoutMineArticles.getCell("gridMyarticles").attach(this.gridMyarticles)
        // sidebarArticletools
        this.sidebarArticletools = this.sidebarArticletools_create()
        this.sidebarArticletools_event()
        this.sidebarArticletools_reload()
        this.layoutMineArticles.getCell("sidebarArticletools").attach(this.sidebarArticletools)
    },
    toolbarMyarticles_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyarticles,
        });
        return mytoolbar;
    },
    toolbarMyarticles_event() {
        var that = this;
        var myevents = this.toolbarMyarticles.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridMyarticles);
            switch (id) {
                case "new":
                    var popupArticleNew = new PopupDHX({
                        css: "dhx_widget--bordered"
                    })
                    popupArticleNew.attachHTML("<div style='color: #0288d1;padding: 20px; font-size: 20px; color: 'blue'; text-align: center'>\
                    <i class='iconfont icon-shoucang'> 请在左侧标签栏「提交」中上传文章<br><br>\
                    <i class='iconfont icon-shoucang1'> 请在上方标签栏「发现」中收藏文章</div>"),
                    popupArticleNew.show(document.querySelector("[data-dhx-id=new]"))
                    break;
                case "delete":
                    if(articleids.length != 0){
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除或取消收藏这些文章吗？",
                            buttons: ["取消", "确认"],
                        }).then(function(id){
                            if(id){
                                that.articlesDelete(articleids);
                                console.log("已确认删除id为" + articleids + "的文章")
                            }
                        })
                    }
                    break;
                case "addto":
                    if(articleids.length != 0){
                        that.articlesAddto(articleids);
                        console.log("已添加文章" + articleids + "至文集" + "categoryid")
                    }
                    break;
                case "refresh":
                    that.datagridMyarticles.removeAll()
                    that.gridMyarticles_reload();
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
          switch (id) {
            case "keywords":
              that.gridMyarticles_reload();
              break;
          }
        });
    },
    toolbarMyarticles_reload() {
        var mydata = [
            {
                id: "new",
                icon: "dxi dxi-plus",
                value: "新建",
                count: 0,
            },
            {
                id: "delete",
                icon: "dxi dxi-delete",
                value: "删除",
            },
            {
                id: "modify",
                value: "修改",
                icon: "dxi dxi-pencil",
            },
            {
                id: "refresh",
                value: "刷新",
                icon: "dxi dxi-rotate-right"
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入查找关键字",
                tooltip:
                "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        this.datatoolbarMyarticles.parse(mydata);
    },
    gridMyarticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMyarticles,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridMyarticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 30,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable:false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                        : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                // {
                //     width: 80,
                //     id: "creator",
                //     header: [{ text: "作者", align: "center" }],
                //     align: "center",
                // },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "创建日期", align: "center" }],
                    align: "center",
                },
                // {
                //     width: 150,
                //     id: "modifytime",
                //     header: [{ text: "修改日期", align: "center" }],
                //     align: "center",
                // },
                // {
                //     autoWidth: true,
                //     id: "keyword",
                //     header: [{ text: "关键字", align: "center" }],
                //     align: "center",
                // },
            ],
        });
        return mygrid;
    },
    gridMyarticles_event(){
        var that = this;
        var myevents = this.gridMyarticles.events;
        myevents.on("cellClick", function(row,column,e){
            var ids = that.getSelectedIds(that.gridMyarticles)
            if(ids.length == 1){
                if(ids[0][0] == 'm'){
                    that.toolbarMyarticles.enable("modify")
                }else{
                    that.toolbarMyarticles.disable("modify")
                }
            }else{
                that.toolbarMyarticles.disable("modify")
            }
            let articleid = row.id.slice(1);
            that.reloadDetail(that.layoutMineArticles, articleid);
        });
    },
    gridMyarticles_reload() {
        var that = this;
        var dataset = [];
        AjaxDHX.get("/mine/datagridMyarticles", {})
        .then(function (res) {
            switch (res.msgid) {
                case 100: // 验证器未通过
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                            header: field,
                            text: res.errs[field].join(""),
                            buttons: ["关闭"],
                        });
                    }
                    break;
                case 200: // 正常获取数据
                case 201: // 获取空数据
                    // MessageDHX({
                    //     text: res.msg,
                    //     expire: 1000,
                    // });
                    for(let i = 0; i<res.data.length; ++i){
                        let article = {
                            // m 表示自己的
                            id: 'm' + res.data[i].id,
                            creator: res.data[i].creator.realname,
                            title: res.data[i].title,
                            // category: res.data[i].category[0] = null? "": res.data[i].category[0].name,
                            createtime: relativeTime(rTime(res.data[i].createtime)),
                            modifytime: relativeTime(rTime(res.data[i].modifytime)),
                            isMine: true,
                            keyword: "",
                        }
                        dataset.push(article)
                    }
                    break;
            }
        }).then(function(){ // 先我自己的后我收藏的
            AjaxDHX.get("/mine/datagridCollectarticles", {})
            .then(function (res) {
                switch (res.msgid) {
                    case 100: // 验证器未通过
                        var field;
                        for (field in res.errs) {
                            AlertDHX({
                                header: field,
                                text: res.errs[field].join(""),
                                buttons: ["关闭"],
                            });
                        }
                        break;
                    case 200: // 正常获取数据
                    case 201: // 获取空数据
                        for(let i=0;i<res.data.length; ++i){
                            let article = {
                                // c 表示收藏的
                                id: 'c' + res.data[i].id,
                                creator: res.data[i].creator.realname,
                                title: res.data[i].title,
                                // category: res.data[i].category[0] = null? "": res.data[i].category[0].name,
                                createtime: relativeTime(rTime(res.data[i].createtime)),
                                modifytime: relativeTime(rTime(res.data[i].modifytime)),
                                isMine: false,
                                keyword: "",
                            }
                            dataset.push(article);
                        }
                        that.datagridMyarticles.parse(dataset);
                        break;
                }
            })
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    sidebarArticletools_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
                collapsed: true,
                data: [
                    {
                        id: "articleLike",
                        value: "点赞",
                        icon: "iconfont icon-dianzan"
                    },
                    // {
                    //     id: "articleReward",
                    //     value: "点着玩儿",
                    //     icon: "iconfont icon-toubi"
                    // },
                    {
                        id: "articleCite",
                        value: "收藏",
                        icon: "iconfont icon-shoucang"
                    },
                    {
                        id: "articleShare",
                        value: "分享",
                        icon: "iconfont icon-fenxiang"

                    },
                    {
                        id: "articleComment",
                        value: "评论",
                        icon: "iconfont icon-pinglun"
                    },
                    {
                        type: "spacer"
                    },
                    {
                        id: "articleDownload",
                        value: "下载",
                        icon: "iconfont icon-xiazai2"
                    }
                ]
        });
        return mysidebar;
    },
    sidebarArticletools_event(){
        var that = this;
        var myevents = this.sidebarArticletools.events;
        myevents.on("click", function (id) {
            switch (id) { //todo
                case "articleLike":
                    that.sidebarArticletools.data.getItem(id).icon =
                    (that.sidebarArticletools.data.getItem(id).icon == "iconfont icon-dianzan") ?
                    "iconfont icon-dianzan1" : "iconfont icon-dianzan"
                    that.sidebarArticletools.data.getItem(id).value =
                    (that.sidebarArticletools.data.getItem(id).value == "点赞") ?
                    "取消点赞" : "点赞"
                    that.sidebarArticletools.paint();
                    AjaxDHX.get("/articleLike", {articleid: that.gridMyarticles.selection.getCell().row.id, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-dianzan1"
                            that.sidebarArticletools.paint();
                        }else{
                            that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-dianzan"
                            that.sidebarArticletools.paint();
                        }
                    })
                    // that.sidebarArticletools.paint();
                    break;
                case "articleCite":
                    if(that.sidebarArticletools.data.getItem(id).icon == "iconfont icon-shoucang"){
                        that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-shoucang1"
                    }else{
                        that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-shoucang"
                    }
                    that.sidebarArticletools.paint();
                    break;
                case "articleShare":
                    break;
                case "articleComment":
                    break;
                case "articleDownload":
                    break;
            }
        });
    },
    sidebarArticletools_reload(articleid){
        var that = this;
        AjaxDHX.get("/articleProperties",{articleid: articleid})
        .then(function(res){
            if(res.data['isLike'] == 1){
                that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan1"
                that.sidebarArticletools.data.getItem("articleLike").value = "取消点赞"
            }else{
                that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan"
                that.sidebarArticletools.data.getItem("articleLike").value = "点赞"
            }
            if(res.data['isCite'] == 1){
                that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang1"
            }else{
                that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang"
            }
            that.sidebarArticletools.paint();
        })
    },
    reloadDetail: function (object, id) {
        var that = this;
        var articleid = id;
        var title = "";
        var content = "";
        var contentOrigin = "";
        var fullHtml = "";
        AjaxDHX.get("/article", {articleid: articleid})
        .then(function (res) {
            title = res.data["title"]
            content = res.data["content"]
            contentOrigin = res.data["contentOrigin"] // 文章原始内容（未更改mediapath，用于文章修改)
            let description = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
            "<tr>" +
            "<td><i class='iconfont icon-zuozhe'></i> " + res.data['author'] + "</td>" +
            "<td><i class='iconfont icon-shijian'></i> " + relativeTime(rTime(res.data["createtime"])) + "</td>" +
            "<td><i class='iconfont icon-dianzan'></i> " + res.data['likeNum'] + "</td>" +
            "<td><i class='iconfont icon-shoucang'></i> " + res.data['citeNum'] + "</td>" +
            "<td><i class='iconfont icon-pinglun'></i> " + res.data['commentNum'] + "</td>" +
            // "<td><i class='iconfont icon-fabu'></i> " + relativeTime(rTime(res.data["modifytime"])) + "</td>" +
            "</tr></table></div>";
            fullHtml = fullHtml + "<div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='description'>" + marked.parse(description) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div>"
            object.getCell("htmlTheArticle").attachHTML(fullHtml)
        })
        .catch(function (err) {
            console.log(err);
        });
        that.toolbarMyarticles.events.on("click", function (id) {
            switch (id) {
                case "modify": // todo
                    // LayoutMine.sidebarTopics.select("submit")
                    // layoutMineManager.getCell("layoutMineright").attach(layoutMinesubmit);
                    // LayoutMinesubmit.submitForm.getItem('articleid').setValue(articleid);
                    // LayoutMinesubmit.submitForm.getItem('title').setValue(title);
                    // LayoutMinesubmit.editorForm.getItem("textareaEditor").setValue(contentOrigin);
                    // layoutMinesubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(title) + "</div>" +
                    // "<div class='lookup'>" + marked.parse(contentOrigin) + "</div>")
                    break;
            }
        });
    },
    articlesDelete(articleids){
        var that = this;
        AjaxDHX.delete("/mine/articlesDelete", {
            articleids: articleids,
            _token: that.getCSRF(),
        }).then(function(res){
            that.datagridMyarticles.remove(articleids)
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMineArticles = LayoutMineArticles.init()

export{
    layoutMineArticles
}
