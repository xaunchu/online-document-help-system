/* 查看 */
import {
    Layout as LayoutDHX,
    Window as WindowDHX,
    Tabbar as TabbarDHX,
    Grid as GridDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
    DataCollection,
    LazyDataProxy as LazyDataProxy
} from "dhx-suite-package";
import {
    ajax as AjaxDHX,
} from "dhx-suite-package";

import { marked } from "marked";
import { relativeTime, rTime } from "../kinghelpers";


var LayoutDiscoveryManager = ({
    // 0
    layoutDiscoveryManager: null,

    // 1
    // 1.1 tabbarRanks1
    tabbarRanks1: null,
    // 1.1.1
    layoutArticlesLatest: null,
    // 1.1.1.1
    gridArticlesLatest: null,
    datagridArticlesLatest: new DataCollection(),
    // 1.1.2
    layoutArticlesSearch: null,
    // 1.1.2.1
    toolbarArticlesSearch: null,
    // 1.1.2.2
    gridArticlesResult: null,
    datagridArticlesResult: new DataCollection(),

    // 1.2 tabbarRanks2
    // 1.2.1
    layoutArticlesRead: null,
    // 1.2.1.1
    gridArticlesRead: null,
    datagridArticlesRead: new DataCollection(),
    // 1.2.1
    layoutArticlesLiked: null,
    // 1.2.2.1
    gridArticlesLiked: null,
    datagridArticlesLiked: new DataCollection(),
    // 1.2.1
    layoutArticlesCited: null,
    // 1.2.3.1
    gridArticlesCited: null,
    datagridArticlesCited: new DataCollection(),

    // 2
    // 2.2
    sidebarTheArticle: null,
    uniqueArticleid: null, // 暂存此时唯一打开的文章id，用于工具栏点击
    uniqueSelection: null, // 暂存此时唯一选中的selection，计划用于切换tabbar切换时的自动选中（难以实现）
    init(){
        // layoutDiscoveryManager
        this.layoutDiscoveryManager = this.layoutDiscoveryManager_create();
        this.layoutDiscoveryManager_event();
        this.layoutDiscoveryManager_reload();
        return this.layoutDiscoveryManager;
    },
    // 以前需要的功能，每个reload都是提供给外部的刷新接口，用于事件触发刷新
    reload(){
        this.layoutArticlesLatest_reload()
    },
    // setViewOfArticle(articleid, keywords){
    //     var that = this;
    //     this.tabbarRanks1.setActive("layoutArticlesSearch")
    //     if(articleid != false){
    //         var dataset = []
    //         AjaxDHX.get("/article", {articleid: articleid})
    //         .then(function(res){
    //             let article = {
    //                 id: res.data.id,
    //                 creator: res.data["author"],
    //                 title: res.data.title,
    //                 createtime: relativeTime(rTime(res.data.createtime)),
    //                 modifytime: relativeTime(rTime(res.data.modifytime)),
    //                 keywords: '',
    //             }
    //             dataset.push(article)
    //             return dataset
    //         }).then(function(dataset){
    //             setTimeout(function(){
    //                 that.datagridArticlesResult.removeAll()
    //                 that.gridArticlesResult.data.parse(dataset)
    //                 that.reloadDetail(that.layoutDiscoveryManager, articleid)
    //             }, 1000)
    //         })
    //         this.gridArticlesResult.scrollTo(articleid, "cntr");
    //     }else{
    //         this.gridArticlesResult_reload(keywords=keywords)
    //     }
    // },
    layoutDiscoveryManager_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    width: "40%",
                    header: "概览",
                    resizable: true,
                    collapsable: true,
                    rows: [
                        {
                            id: "tabbarRanks1",
                            resizable: true,
                        },
                        {
                            id: "tabbarRanks2",
                            height: "46%",
                            resizable: true,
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
                            id: "sidebarTheArticle",
                            width:"content",
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutDiscoveryManager_event(){

    },
    layoutDiscoveryManager_reload(){
        // tabbarRanks1
        this.tabbarRanks1 = this.tabbarRanks1_create()
        this.tabbarRanks1_event()
        this.tabbarRanks1_reload()
        this.layoutDiscoveryManager.getCell("tabbarRanks1").attach(this.tabbarRanks1)
        // tabbarRanks2
        this.tabbarRanks2 = this.tabbarRanks2_create()
        this.tabbarRanks2_event()
        this.tabbarRanks2_reload()
        this.layoutDiscoveryManager.getCell("tabbarRanks2").attach(this.tabbarRanks2)
        // sidebarTheArticle
        this.sidebarTheArticle = this.sidebarTheArticle_create()
        this.sidebarTheArticle_event()
        this.layoutDiscoveryManager.getCell("sidebarTheArticle").attach(this.sidebarTheArticle)
    },
    tabbarRanks1_create(){
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            activeTab: "layoutArticlesLatest",
            views: [
                {   id:"layoutArticlesLatest", tab: "最新文章" },
                {   id:"layoutArticlesSearch", tab: "搜索" },
            ]
        });
        return mytabbar;
    },
    tabbarRanks1_event(){
        // var that = this;
        // var myevents = this.tabbarRanks1.events;
        // myevents.on("change", function(id, prev){
        //     if(id=="layoutArticlesSearch"){
        //         that.layoutArticlesSearch_reload()
        //     }else{
        //         that.layoutArticlesLatest_reload()
        //     }
        // });
    },
    tabbarRanks1_reload(){
        // layoutArticlesLatest
        this.layoutArticlesLatest = this.layoutArticlesLatest_create()
        this.layoutArticlesLatest_event()
        this.layoutArticlesLatest_reload()
        this.tabbarRanks1.getCell("layoutArticlesLatest").attach(this.layoutArticlesLatest)
        // layoutArticlesSearch
        this.layoutArticlesSearch = this.layoutArticlesSearch_create()
        this.layoutArticlesSearch_event()
        this.layoutArticlesSearch_reload()
        this.tabbarRanks1.getCell("layoutArticlesSearch").attach(this.layoutArticlesSearch)
    },
    layoutArticlesLatest_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    id: "gridArticlesLatest",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesLatest_event(){

    },
    layoutArticlesLatest_reload(){
        // gridArticlesLatest
        this.gridArticlesLatest = this.gridArticlesLatest_create()
        this.gridArticlesLatest_event()
        this.gridArticlesLatest_reload()
        this.layoutArticlesLatest.getCell("gridArticlesLatest").attach(this.gridArticlesLatest);
    },
    gridArticlesLatest_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesLatest,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{text: "No.", align: "left"}],
                    align: "center",
                    sortable:false,
                    template: function (text, row, col) {
                        return that.datagridArticlesLatest.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticlesLatest_event(){
        var that = this;
        var myevents = this.gridArticlesLatest.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesLatest.selection.setCell(row);
            that.reloadDetail(that.layoutDiscoveryManager, row.id);
            that.cancelOtherSelect(that.gridArticlesLatest)
        });
    },
    gridArticlesLatest_reload(){
        var that = this;
        var dataset = [];
        AjaxDHX.get("/articles", {criteria: "latest", isRank: 1})
        .then(function(res){
            for(let i=0;i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    createtime: relativeTime(rTime(res.data[i].createtime)),
                    modifytime: relativeTime(rTime(res.data[i].modifytime)),
                    keywords: '',
                }
                dataset.push(article);
            }
            that.gridArticlesLatest.data.parse(dataset)
        })
    },
    layoutArticlesSearch_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    type: "line",
                    height: "content",
                    id: "toolbarArticlesSearch"
                },
                {
                    id: "gridArticlesResult"
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesSearch_event(){

    },
    layoutArticlesSearch_reload(){
        // toolbarArticlesSearch
        this.toolbarArticlesSearch = this.toolbarArticlesSearch_create()
        this.toolbarArticlesSearch_event()
        this.toolbarArticlesSearch_reload()
        this.layoutArticlesSearch.getCell("toolbarArticlesSearch").attach(this.toolbarArticlesSearch)
        // gridArticlesResult
        this.gridArticlesResult = this.gridArticlesResult_create()
        this.gridArticlesResult_event()
        this.gridArticlesResult_reload()
        this.layoutArticlesSearch.getCell("gridArticlesResult").attach(this.gridArticlesResult)
    },
    toolbarArticlesSearch_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: [
                {
                    id:"search",
                    type: "input",
                    icon: "dxi dxi-magnify",
                    placeholder:"请输入关键字",
                    tooltip: "通过关键字筛选"
                },
                {
                    id:"clear",
                    icon: "iconfont icon-qingchu",
                    value:"清除"
                },
                {
                    type: "spacer",
                },
                {
                    type: "title",
                    value: "排序方式："
                },
                {
                    id:"criteria",
                    type: "selectButton",
                    value: "综合",
                    items: [
                        { value: "最新", id: "latest" },
                        { value: "点赞", id: "like" },
                        { value: "收藏", id: "cite" },
                        { value: "阅读", id: "read" },
                        { value: "评论", id: "comment" },
                    ]
                },
            ],
        });
        return mytoolbar;
    },
    toolbarArticlesSearch_event() {
        var that = this;
        var myevents = this.toolbarArticlesSearch.events;
        myevents.on("inputChange",function(id, newvalue){
            if(id=="search"){
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                var dict = new Map([["最新", "latest"], ["点赞", "like"],
                ["收藏", "cite"], ["阅读", "read"], ["评论", "comment"]])
                var criteria = dict.get(that.toolbarArticlesSearch.getState().criteria)
                that.gridArticlesResult_reload(criteria, keywords);
            }
        });
        myevents.on("click",function(id){
            if(id=="clear"){
                this.setState({search:""});
                that.gridArticlesResult_reload(criteria, keywords);
            }
            if( id=="latest"|| id=="like"|| id=="cite"|| id=="read"|| id=="comment"){
                var criteria = id;
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                // that.gridArticlesResult.data.removeAll()
                that.gridArticlesResult_reload(criteria, keywords);
            }
        });
    },
    toolbarArticlesSearch_reload() {

    },
    gridArticlesResult_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesResult,
            height: 40,
            headerRowHeight: 40,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    noHeader: true,
                    header: [{text: "No.", align: "left"}],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticlesResult.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticlesResult_event(){
        var that = this;
        var myevents = this.gridArticlesResult.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesResult.selection.setCell(row);
            that.reloadDetail(that.layoutDiscoveryManager, row.id);
            that.cancelOtherSelect(that.gridArticlesResult)
        });
    },
    gridArticlesResult_reload(criteria="latest", keywords=""){
        // 默认为加载最新的，无关键字
        var that = this;
        var dataset = [];
        // var lazyDataProxy = new LazyDataProxy("/articles", {
        //     limit: 1,
        //     prepare: 5,
        //     delay: 100,
        //     from: 0
        // });
        AjaxDHX.get("/articles", {criteria: criteria, keywords: keywords})
        .then(function(res){
            for(let i=0;i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    createtime: relativeTime(rTime(res.data[i].createtime)),
                    modifytime: relativeTime(rTime(res.data[i].modifytime)),
                    keywords: '',
                }
                dataset.push(article);
            }
            that.gridArticlesResult.data.parse(dataset)
            // that.gridArticlesResult.data.parse(lazyDataProxy)
        })
    },
    tabbarRanks2_create(){
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            activeTab: "layoutArticlesRead",
            views: [
                {   id:"layoutArticlesRead", tab: "最多阅读" },
                {   id:"layoutArticlesLiked", tab: "最多点赞" },
                {   id:"layoutArticlesCited", tab: "最多引用" },
            ]
        });
        return mytabbar;
    },
    tabbarRanks2_event(){
        // var that = this;
        // var myevents = this.tabbarRanks2.events;
        // myevents.on("change", function(id, prev){
        //     if(id=="layoutArticlesLiked"){
        //         that.layoutArticlesLiked_reload()
        //     }else if(id=="layoutArticlesCited"){
        //         that.layoutArticlesCited_reload()
        //     }else{
        //         that.layoutArticlesRead_reload()
        //     }
        // });
    },
    tabbarRanks2_reload(){
        // layoutArticlesRead
        this.layoutArticlesRead = this.layoutArticlesRead_create()
        this.layoutArticlesRead_event()
        this.layoutArticlesRead_reload()
        this.tabbarRanks2.getCell("layoutArticlesRead").attach(this.layoutArticlesRead)
        // layoutArticlesLiked
        this.layoutArticlesLiked = this.layoutArticlesLiked_create()
        this.layoutArticlesLiked_event()
        this.layoutArticlesLiked_reload()
        this.tabbarRanks2.getCell("layoutArticlesLiked").attach(this.layoutArticlesLiked)
        // layoutArticlesCited
        this.layoutArticlesCited = this.layoutArticlesCited_create()
        this.layoutArticlesCited_event()
        this.layoutArticlesCited_reload()
        this.tabbarRanks2.getCell("layoutArticlesCited").attach(this.layoutArticlesCited)
    },
    layoutArticlesRead_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    id: "gridArticlesRead",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesRead_event(){

    },
    layoutArticlesRead_reload(){
        // gridArticlesRead
        this.gridArticlesRead = this.gridArticlesRead_create()
        this.gridArticlesRead_event()
        this.gridArticlesRead_reload()
        this.layoutArticlesRead.getCell("gridArticlesRead").attach(this.gridArticlesRead);
    },
    gridArticlesRead_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesRead,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{text: "No.", align: "left"}],
                    align: "center",
                    sortable:false,
                    template: function (text, row, col) {
                        return that.datagridArticlesRead.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticlesRead_reload(){
        var that = this;
        var dataset = [];
        AjaxDHX.get("/articles", {criteria: "read", isRank: 1})
        .then(function(res){
            for(let i=0;i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    createtime: relativeTime(rTime(res.data[i].createtime)),
                    modifytime: relativeTime(rTime(res.data[i].modifytime)),
                    keywords: '',
                }
                dataset.push(article);
            }
            that.gridArticlesRead.data.parse(dataset)
        })
    },
    gridArticlesRead_event(){
        var that = this;
        var myevents = this.gridArticlesRead.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesRead.selection.setCell(row);
            that.reloadDetail(that.layoutDiscoveryManager, row.id);
            that.cancelOtherSelect(that.gridArticlesRead)
        });
    },
    layoutArticlesLiked_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            width: "content",
            rows:[
                {
                    id: "gridArticlesLiked",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesLiked_event(){

    },
    layoutArticlesLiked_reload(){
        // gridArticlesLiked
        this.gridArticlesLiked = this.gridArticlesLiked_create()
        this.gridArticlesLiked_event()
        this.gridArticlesLiked_reload()
        this.layoutArticlesLiked.getCell("gridArticlesLiked").attach(this.gridArticlesLiked);
    },
    gridArticlesLiked_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesLiked,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{text: "No.", align: "left"}],
                    align: "center",
                    sortable:false,
                    template: function (text, row, col) {
                        return that.datagridArticlesLiked.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticlesLiked_reload(){
        var that = this;
        var dataset = [];

        AjaxDHX.get("/articles", {criteria: "like", isRank: 1})
        .then(function(res){
            for(let i=0;i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    createtime: relativeTime(rTime(res.data[i].createtime)),
                    modifytime: relativeTime(rTime(res.data[i].modifytime)),
                    keywords: '',
                }
                dataset.push(article);
            }
            that.gridArticlesLiked.data.parse(dataset)
        })
    },
    gridArticlesLiked_event(){
        var that = this;
        var myevents = this.gridArticlesLiked.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesLiked.selection.setCell(row);
            that.reloadDetail(that.layoutDiscoveryManager, row.id);
            that.cancelOtherSelect(that.gridArticlesLiked)
        });
    },
    layoutArticlesCited_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    id: "gridArticlesCited",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesCited_event(){

    },
    layoutArticlesCited_reload(){
        // gridArticlesCited
        this.gridArticlesCited = this.gridArticlesCited_create()
        this.gridArticlesCited_event()
        this.gridArticlesCited_reload()
        this.layoutArticlesCited.getCell("gridArticlesCited").attach(this.gridArticlesCited);
    },
    gridArticlesCited_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesCited,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{text: "No.", align: "left"}],
                    align: "center",
                    sortable:false,
                    template: function (text, row, col) {
                        return that.datagridArticlesCited.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticlesCited_reload(){
        var that = this;
        var dataset = [];
        AjaxDHX.get("/articles", {criteria: "cite", isRank: 1})
        .then(function(res){
            for(let i=0;i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    createtime: relativeTime(rTime(res.data[i].createtime)),
                    modifytime: relativeTime(rTime(res.data[i].modifytime)),
                    keywords: '',
                }
                dataset.push(article);
            }
            that.gridArticlesCited.data.parse(dataset)
        })
    },
    gridArticlesCited_event(){
        var that = this;
        var myevents = this.gridArticlesCited.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesCited.selection.setCell(row);
            that.reloadDetail(that.layoutDiscoveryManager, row.id);
            that.cancelOtherSelect(that.gridArticlesCited)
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
                //     value: "投币",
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
            if(res.data['isCite'] == 1){
                that.sidebarTheArticle.data.getItem("articleCite").icon = "iconfont icon-shoucang1"
            }else{
                that.sidebarTheArticle.data.getItem("articleCite").icon = "iconfont icon-shoucang"
            }
            that.sidebarTheArticle.paint();
        })
    },
    sidebarTheArticle_event(){
        var that = this;
        var myevents = this.sidebarTheArticle.events;
        myevents.on("click", function (id) {
            switch (id) { //todo
                case "articleLike":
                    that.sidebarTheArticle.data.getItem(id).icon =
                    (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-dianzan") ?
                    "iconfont icon-dianzan1" : "iconfont icon-dianzan"
                    that.sidebarTheArticle.data.getItem(id).value =
                    (that.sidebarTheArticle.data.getItem(id).value == "点赞") ?
                    "取消点赞" : "点赞"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.get("/articleLike", {articleid: that.uniqueArticleid, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan1"
                            that.sidebarTheArticle.paint();
                        }else{
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan"
                            that.sidebarTheArticle.paint();
                        }
                    })
                    // that.sidebarTheArticle.paint();
                    break;
                // case "articleReward":
                //     if(that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-toubi"){
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi1"
                //     }else{
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi"
                //     }
                //     that.sidebarTheArticle.paint();
                //     break;
                case "articleCite":
                    that.sidebarTheArticle.data.getItem(id).icon =
                    (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-shoucang") ?
                    "iconfont icon-shoucang1" : "iconfont icon-shoucang"
                    that.sidebarTheArticle.data.getItem(id).value =
                    (that.sidebarTheArticle.data.getItem(id).value == "收藏") ?
                    "取消收藏" : "收藏"
                    AjaxDHX.get("/articleCite", {articleid: that.uniqueArticleid, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang1"
                            that.sidebarTheArticle.paint();
                        }else{
                            that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang"
                            that.sidebarTheArticle.paint();
                        }
                    })
                    // that.sidebarTheArticle.paint();
                    break;
                case "articleShare":
                    break;
                case "articleComment":
                    break;
                case "articleModify":
                    break;
                case "articleDownload":
                    break;
            }
        });
    },
    reloadDetail(object, id) {
        object.getCell("htmlTheArticle").attachHTML("");
        this.uniqueArticleid = id; // 全局变量，暂存此时打开的文章id
        var selectedQuestion = id;
        this.sidebarTheArticle_reload(id)
        var title = "";
        var content = "";
        var fullHtml = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            title = res.data["title"]
            content = res.data["content"]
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
    },
    cancelOtherSelect(object){
        var objectList = [this.gridArticlesLatest, this.gridArticlesResult, this.gridArticlesRead, this.gridArticlesLiked, this.gridArticlesCited];
        objectList.forEach(element => {
            if(element != object){
                if(element.selection.getCell()!=undefined){
                    element.selection.removeCell()
                }
            }
        });
        this.uniqueSelection = object.selection;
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

var layoutDiscoveryManager = LayoutDiscoveryManager.init();

export{
    layoutDiscoveryManager
}
