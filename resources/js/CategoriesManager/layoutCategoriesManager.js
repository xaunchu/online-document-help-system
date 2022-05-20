/* 类别 */
import {
    ajax as AjaxDHX,
    DataCollection,
    TreeCollection,
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    Grid as GridDHX,
    Tree as TreeDHX,
} from "dhx-suite-package";


var LayoutCategoriesManager = ({
    layoutCategoriesManager: null,
    toolbarCategories: null,
    treeFullcategories: null,
    tabbarSubCategories: null,
    gridSubcategories: null,
    gridArticles: null,
    datatreeFullcategories: new TreeCollection(),
    datagridSubcategories: new DataCollection(),
    datagridArticles: new DataCollection(),


    init(){
        // layout
        this.layoutCategoriesManager = this.layoutCategoriesManager_create()
        this.layoutCategoriesManager_event()
        this.layoutCategoriesManager_reload()
        return this.layoutCategoriesManager;
    },
    reload(){
        this.treeFullcategories_reload()
    },
    layoutCategoriesManager_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    id: "trees_question",
                    resizable: true,
                    width: "300",
                    rows:[
                        {
                            id: "toolbarCategories",
                            height: "content",
                        },
                        {
                            id: "treeFullcategories",
                        },
                    ]
                },
                {
                    id: "trees_body",
                    rows: [
                        {
                            id: "trees_content",
                            cols: [
                                {id: "tabbarSubCategories"},
                            ]
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutCategoriesManager_event(){

    },
    layoutCategoriesManager_reload(){
        // toolbarCategories
        this.toolbarCategories = this.toolbarCategories_create()
        this.toolbarCategories_events()
        this.toolbarCategories_reload()
        this.layoutCategoriesManager.getCell("toolbarCategories").attach(this.toolbarCategories);
        // treeFullcategories
        this.treeFullcategories = this.treeFullcategories_create()
        this.treeFullcategories_event()
        this.treeFullcategories_reload()
        this.layoutCategoriesManager.getCell("treeFullcategories").attach(this.treeFullcategories);
        // tabbarSubCategories
        this.tabbarSubCategories = this.tabbarSubCategories_create()
        this.tabbarSubCategories_event()
        this.tabbarSubCategories_reload()
        this.layoutCategoriesManager.getCell('tabbarSubCategories').attach(this.tabbarSubCategories);
        // gridSubcategories
        this.gridSubcategories = this.gridSubcategories_create()
        this.gridSubcategories_event()
        this.gridSubcategories_reload()
        this.tabbarSubCategories.getCell('gridSubcategories').attach(this.gridSubcategories);
        // gridArticles
        this.gridArticles = this.gridArticles_create()
        this.gridArticles_event()
        this.gridArticles_reload()
        this.tabbarSubCategories.getCell('gridArticles').attach(this.gridArticles);
    },
    toolbarCategories_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: [
                {
                    id:"trees_search",
                    type: "input",
                    icon: " iconfont icon-sousuo",
                    placeholder:"请输入关键字",
                    // value: "",
                    tooltip: "通过关键字筛选"
                },
                {
                    id:"trees_clear",
                    icon: "iconfont icon-qingchu",
                    value:"清除"
                }
            ],
        });
        return mytoolbar;
    },
    toolbarCategories_events() {
        var that = this;
        var myevents = this.toolbarCategories.events;
        myevents.on("inputChange",function(id,newvalue){
            if(id=="trees_search"){
                that.listCategories.data.filter(function(item){
                    return item.title.includes(newvalue);
                });
            }else{
                that.listCategories.data.filter();
            }
        });
        myevents.on("click",function(id){
            if(id=="trees_clear"){
                this.setState({search:""});
                that.reloadQuestions();
            }
        });
    },
    toolbarCategories_reload() {

    },
    treeFullcategories_create() {
        var mytree = new TreeDHX(null, {
            data: this.datatreeFullcategories,
        });
        return mytree;
    },
    treeFullcategories_event() {
        var that = this;
        var mytree = this.treeFullcategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (id) {
            that.gridSubcategories_reload();
            that.gridArticles_reload();
            // 若选中节点有子节点，则展开
            if (that.datatreeFullcategories.haveItems(id)) {
                mytree.expand(id);
            }
            // 若选中节点有父节点，则展开父节点
            // if (that.datatreeFullcategories.getParent(id)) {
            //   mytree.expand(that.datatreeFullcategories.getParent(id));
            // }
        });
    },
    treeFullcategories_reload(treesid) {
        var that = this;
        var mytree = this.treeFullcategories;
        var data = mytree.data;
        AjaxDHX.get("/categories/datatreeFullcategories")
        .then(function (res) {
            switch (res.msgid) {
                case 200: // 正常获取数据
                case 201: // 获取空数据
                    // MessageDHX({
                    //     text: res.msg,
                    //     expire: 1000,
                    // });
                    data.parse(res.data);
                    // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                    var sel = that.getSelectedId_treeFullcategories(); // 原来选中的节点
                    mytree.selection.remove(); // 清除原来的选中
                    if (treesid && data.exists(treesid)) {
                        // 预置了要选中的节点，且该节点存在，则选中它
                        mytree.selection.add(treesid);
                    } else if (sel) {
                        // 否则，选中原来的值
                        mytree.selection.add(sel);
                    } else {
                        // 原来没有选中，则自动选中第1个节点
                        mytree.selection.add(data.getId(0));
                    }
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });

    },
    tabbarSubCategories_create() {
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            views: [
                { tab: "文章", id: "gridArticles" },
                { tab: "子类别", id: "gridSubcategories" },
            ]
        });
        return mytabbar;
    },
    tabbarSubCategories_event() {

    },
    tabbarSubCategories_reload() {

    },
    gridSubcategories_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridSubcategories,
            columns: [
                {
                    width: 80,
                    id: "cntr",
                    header: [{ text: "序号", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridSubcategories.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 100,
                    id: "treesname",
                    header: [{ text: "类别名称", align: "center" }],
                    align: "center",
                },
                {
                    width: 80,
                    id: "isenable",
                    header: [{ text: "启用", align: "center" }],
                    align: "center",
                    type: "boolean",
                },
                // {
                //     minWidth: 125,
                //     id: "adminrealname",
                //     header: [{ text: "管理员", align: "center" }],
                //     align: "center",
                // },
                {
                    autoWidth: true,
                    id: "remark",
                    header: [{ text: "说明" }],
                },
            ],
        });
        return mygrid;
    },
    gridSubcategories_event() {

    },
    gridSubcategories_reload() {
        var that = this;
        var treesid, keywords;
        treesid = this.getSelectedId_treeFullcategories();
        if (!treesid) {
            alert("未选中类别");
            return;
        }
        // keywords = this.toolbarSubcategories.getState("keywords");
        // if (keywords) {
        //     if (keywords.length > 32) {
        //         keywords = keywords.substr(0, 31);
        //         MessageDHX({
        //             text: "搜索关键字最大32个字符，超过部分被忽略！",
        //             expire: 1000,
        //         });
        //     }
        // } else {
        //     keywords = "";
        // }
        // AjaxDHX.get("/categories/datagridSubcategories", {
        //     treesid: treesid,
        //     // keywords: keywords,
        //     keywords: "",
        // })
        // .then(function (res) {
        //     switch (res.msgid) {
        //         case 100: // 验证器未通过
        //             var field;
        //             for (field in res.errs) {
        //                 AlertDHX({
        //                     header: field,
        //                     text: res.errs[field].join(""),
        //                     buttons: ["关闭"],
        //                 });
        //             }
        //             break;
        //         case 101: // 未传入参数 keywords
        //             AlertDHX({
        //                 header: "keywords",
        //                 text: res.msg,
        //                 buttons: ["关闭"],
        //             });
        //             break;
        //         case 200: // 正常获取数据
        //         case 201: // 获取空数据
        //             MessageDHX({
        //                 text: res.msg,
        //                 expire: 1000,
        //             });
        //             that.datagridSubcategories.parse(res.data);
        //             break;
        //     }
        // })
        // .catch(function (err) {
        //     console.log(err);
        // });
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
                    width: 80,
                    id: "cntr",
                    header: [{ text: "序号", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 100,
                    id: "creator",
                    header: [{ text: "作者", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    width: 300,
                    // minWidth: 200,
                    // // maxWidth: 400,
                    // maxWidth: 400,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "trees",
                    header: [{ text: "类别", align: "center" }],
                    align: "center",
                },
                {
                    width: 100,
                    id: "filesize",
                    header: [{ text: "文件大小", align: "center" }],
                    align: "center",
                },
                {
                    width: 200,
                    id: "modifytime",
                    header: [{ text: "修改日期", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    id: "remark",
                    header: [{ text: "备注", align: "left" }],
                    align: "center",
                },
            ],
        });
        return mygrid;
    },
    gridArticles_event() {

    },
    gridArticles_reload() {
        var that = this;
        var categoryid, keywords;
        categoryid = this.getSelectedId_treeFullcategories();
        if (!categoryid) {
            alert("未选中类别");
            return;
        }
        // keywords = this.toolbarSubcategories.getState("keywords");
        // if (keywords) {
        //     if (keywords.length > 32) {
        //         keywords = keywords.substr(0, 31);
        //         MessageDHX({
        //             text: "搜索关键字最大32个字符，超过部分被忽略！",
        //             expire: 1000,
        //         });
        //     }
        // } else {
        //     keywords = "";
        // }
        // AjaxDHX.get("/categories/datagridArticles", {
        //     treesid: categoryid,
        //     // keywords: keywords,
        //     keywords: "",
        // })
        // .then(function (res) {
        //     switch (res.msgid) {
        //         case 100: // 验证器未通过
        //             var field;
        //             for (field in res.errs) {
        //             AlertDHX({
        //                 header: field,
        //                 text: res.errs[field].join(""),
        //                 buttons: ["关闭"],
        //             });
        //             }
        //             break;
        //         case 101: // 未传入参数 keywords
        //             AlertDHX({
        //                 header: "keywords",
        //                 text: res.msg,
        //                 buttons: ["关闭"],
        //             });
        //             break;
        //         case 200: // 正常获取数据
        //         case 201: // 获取空数据
        //             MessageDHX({
        //                 text: res.msg,
        //                 expire: 1000,
        //             });
        //             that.datagridArticles.parse(res.data);
        //             break;
        //     }
        // })
        // .catch(function (err) {
        //     console.log(err);
        // });
    },
    getSelectedId_treeFullcategories() {
        var mytree = this.treeFullcategories;
        var selection = mytree.selection;
        return selection.getId();
    },
})

var layoutCategoriesManager = LayoutCategoriesManager.init()

export{
    layoutCategoriesManager
}
