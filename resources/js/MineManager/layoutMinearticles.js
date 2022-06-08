/* 文章 */
import { DataCollection,
    Layout as LayoutDHX,
    TreeCollection,
    Toolbar as ToolbarDHX,
    Grid as GridDHX,
    Popup as PopupDHX,
    Sidebar as SidebarDHX,
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
import { layoutMineManager, sidebarTopics } from "./layoutMineManager";
import { layoutMineSubmit, submitForm, editorForm } from './layoutMineSubmit';
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);


var LayoutMineArticles = ({
    // 0
    layoutMineArticles: null,
    // 1
    toolbarMyarticles: null,
    datatoolbarMyarticles: new TreeCollection(),
    // 2
    gridArticles: null,
    datagridArticles: new DataCollection(),
    // 3
    sidebarTheArticle: null,
    init(){
        // layoutMineArticles
        this.layoutMineArticles = this.layoutMineArticles_create()
        this.layoutMineArticles_event()
        this.layoutMineArticles_reload()
        return this.layoutMineArticles;
    },
    reload(){
        this.toolbarMyarticles_reload()
        this.gridArticles_reload()
    },
    layoutMineArticles_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    header: "文章",
                    resizable: true,
                    collapsable: true,
                    type: "none",
                    rows: [
                        {
                            id: "toolbarMyarticles"
                        },
                        {
                            id: "gridArticles"
                        },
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
                            id: "sidebarTheArticle",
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
        this.toolbarMyarticles_event()
        this.toolbarMyarticles_reload()
        this.layoutMineArticles.getCell("toolbarMyarticles").attach(this.toolbarMyarticles)
        // gridArticles
        this.gridArticles = this.gridArticles_create()
        this.gridArticles_event()
        this.gridArticles_reload()
        this.layoutMineArticles.getCell("gridArticles").attach(this.gridArticles)
        // sidebarTheArticle
        this.sidebarTheArticle = this.sidebarTheArticle_create()
        this.sidebarTheArticle_event()
        this.layoutMineArticles.getCell("sidebarTheArticle").attach(this.sidebarTheArticle)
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
            var articleids = that.getSelectedIds(that.gridArticles);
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
                    that.datagridArticles.removeAll()
                    that.gridArticles_reload();
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
          switch (id) {
            case "keywords":
              that.gridArticles_reload();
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
    gridArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridArticles,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 40,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable: false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                        : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.title
                    },
                },
                // {
                //     width: 75,
                //     id: "createtime",
                //     header: [{ text: "发布日期", align: "center" }],
                //     align: "center",
                //     template: function (text, row, col) {
                //         return that.getDateFromNow(row.createtime)
                //     },
                // },
                {
                    width: 75,
                    id: "modifytime",
                    sortable: false,
                    header: [{ text: "编辑日期", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.getDateFromNow(row.modifytime)
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticles_event(){
        var that = this;
        var myevents = this.gridArticles.events;
        myevents.on("cellClick", function(row, column, e){
            var cells = that.gridArticles.selection.getCells()
            if(cells.length == 1){
                if(cells[0].row.isMine == true){
                    that.toolbarMyarticles.enable("modify")
                }else{
                    that.toolbarMyarticles.disable("modify")
                }
            }else{
                that.toolbarMyarticles.disable("modify")
            }
            let articleid = row.id;
            that.reloadDetail(that.layoutMineArticles, articleid);
        });
    },
    gridArticles_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/datagridArticles", {})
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
                    that.datagridArticles.parse(res.data)
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    sidebarTheArticle_create() {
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
                        id: "articleFavorite",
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
    sidebarTheArticle_event(){
        var that = this;
        var myevents = this.sidebarTheArticle.events;
        myevents.on("click", function (id) {
            switch (id) {
                case "articleLike":
                    that.sidebarTheArticle.data.getItem(id).icon =
                    (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-dianzan") ?
                    "iconfont icon-dianzan1" : "iconfont icon-dianzan"
                    that.sidebarTheArticle.data.getItem(id).value =
                    (that.sidebarTheArticle.data.getItem(id).value == "点赞") ?
                    "取消点赞" : "点赞"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleLike", {articleid: that.gridArticles.selection.getCell().row.id, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan1"
                            that.sidebarTheArticle.paint();
                        }else{
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan"
                            that.sidebarTheArticle.paint();
                        }
                    })
                    break;
                // case "articleReward":
                //     if(that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-toubi"){
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi1"
                //     }else{
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi"
                //     }
                //     that.sidebarTheArticle.paint();
                //     break;
                case "articleFavorite":
                    that.sidebarTheArticle.data.getItem(id).icon =
                    (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-shoucang") ?
                    "iconfont icon-shoucang1" : "iconfont icon-shoucang"
                    that.sidebarTheArticle.data.getItem(id).value =
                    (that.sidebarTheArticle.data.getItem(id).value == "收藏") ?
                    "取消收藏" : "收藏"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleFavorite", {articleid: that.gridArticles.selection.getCell().row.id, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang1"
                            that.sidebarTheArticle.paint();
                            that.gridArticles_reload();
                        }else{
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang"
                            that.sidebarTheArticle.paint();
                            that.gridArticles_reload();
                        }
                    })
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
    sidebarTheArticle_reload(articleid){
        var that = this;
        AjaxDHX.get("/articleProperties",{articleid: articleid})
        .then(function(res){
            if(res.data['isLike'] == 1){
                that.sidebarTheArticle.data.getItem("articleLike").icon = "iconfont icon-dianzan1"
                that.sidebarTheArticle.data.getItem("articleLike").value = "取消点赞"
            }else{
                that.sidebarTheArticle.data.getItem("articleLike").icon = "iconfont icon-dianzan"
                that.sidebarTheArticle.data.getItem("articleLike").value = "点赞"
            }
            if(res.data['isFavorite'] == 1){
                that.sidebarTheArticle.data.getItem("articleFavorite").icon = "iconfont icon-shoucang1"
            }else{
                that.sidebarTheArticle.data.getItem("articleFavorite").icon = "iconfont icon-shoucang"
            }
            that.sidebarTheArticle.paint();
        })
    },
    reloadDetail: function (object, id) {
        var that = this;
        var articleid = id;
        this.sidebarTheArticle_reload(articleid)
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
            "<td><i class='iconfont icon-shijian'></i> " + that.getDateFromNow(res.data["createtime"]) + "</td>" +
            "<td><i class='iconfont icon-dianzan'></i> " + res.data['likeNum'] + "</td>" +
            "<td><i class='iconfont icon-yinyong1'></i> " + res.data['citeNum'] + "</td>" +
            "<td><i class='iconfont icon-pinglun'></i> " + res.data['commentNum'] + "</td>" +
            // "<td><i class='iconfont icon-fabu'></i> " + that.getDateFromNow(res.data["modifytime"]) + "</td>" +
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
                    sidebarTopics.select("submit")
                    layoutMineManager.getCell("layoutMineright").attach(layoutMineSubmit);
                    submitForm.getItem('articleid').setValue(articleid);
                    submitForm.getItem('title').setValue(title);
                    editorForm.getItem("textareaEditor").setValue(contentOrigin);
                    layoutMineSubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(title) + "</div>" +
                    "<div class='lookup'>" + marked.parse(contentOrigin) + "</div>")
                    break;
            }
        });
    },
    articlesDelete(articleids){
        var that = this;
        AjaxDHX.delete("/MineManager/articlesDelete", {
            articleids: articleids,
            _token: that.getCSRF(),
        }).then(function(res){
            that.datagridArticles.remove(articleids)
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
    getDateFromNow(dateUTC) {
        return dayjs(dateUTC).fromNow();
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMineArticles = LayoutMineArticles.init()

export{
    layoutMineArticles
}
