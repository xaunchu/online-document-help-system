import {
    ajax as AjaxDHX,
    message as MessageDHX,
    DataCollection,
    TreeCollection,
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    Grid as GridDHX,
    Tree as TreeDHX,
} from "dhx-suite-package";


const LayoutCategoriesManager = ({
    layoutCategoriesManager: null,
    toolbarCategories: null,
    treeFullcategories: null,
    tabbarSubCategories: null,
    gridSubcategories: null,
    gridArticles: null,
    datatreeFullcategories: new TreeCollection(),
    datagridSubcategories: new DataCollection(),
    datagridArticles: new DataCollection(),


    init() {
        // layout
        this.layoutCategoriesManager = this.layoutCategoriesManager_create()
        this.layoutCategoriesManager_event()
        this.layoutCategoriesManager_reload()
        return this.layoutCategoriesManager;
    },
    reload() {
        this.treeFullcategories_reload()
    },
    layoutCategoriesManager_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            css: "cellheight",
            cols: [
                {
                    id: "trees_question",
                    resizable: true,
                    width: "300",
                    rows: [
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
                                { id: "tabbarSubCategories" },
                            ]
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutCategoriesManager_event() {

    },
    layoutCategoriesManager_reload() {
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
        this.tabbarSubCategories.getCell('gridSubcategories').attach(this.gridSubcategories);
        // gridArticles
        this.gridArticles = this.gridArticles_create()
        this.gridArticles_event()
        this.tabbarSubCategories.getCell('gridArticles').attach(this.gridArticles);
    },
    toolbarCategories_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: [
                {
                    id: "trees_search",
                    type: "input",
                    icon: " iconfont icon-sousuo",
                    placeholder: "请输入关键字",
                    // value: "",
                    tooltip: "通过关键字筛选"

                },
                {
                    id: "trees_clear",
                    icon: "iconfont icon-qingchu",
                    value: "清除"
                }
            ],
        });
        return mytoolbar;
    },
    toolbarCategories_events() {
        var that = this;
        var myevents = this.toolbarCategories.events;
        myevents.on("inputChange", function (id, newvalue) {
            if (id == "trees_search") {
                that.listCategories.data.filter(function (item) {
                    return item.title.includes(newvalue);
                });
            } else {
                that.listCategories.data.filter();
            }
        });
        myevents.on("click", function (id) {
            if (id == "trees_clear") {
                this.setState({ search: "" });
                that.reloadQuestions();
            }
        });
    },
    toolbarCategories_reload() {

    },
    treeFullcategories_create() {
        var mytree = new TreeDHX(null, {
            icon: {
                folder: "dxi dxi-view-grid",
                openFolder: "dxi dxi-view-sequential",
                file: "dxi dxi-view-grid"
            },
            template: function (item, isFolder) {
                return item.name;
            },
            data: this.datatreeFullcategories,
        });
        return mytree;
    },
    treeFullcategories_event() {
        var that = this;
        var mytree = this.treeFullcategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (categoryid) {
            that.gridSubcategories_reload(categoryid);
            that.gridArticles_reload(categoryid);
            mytree.toggle(categoryid)
        })
    },
    treeFullcategories_reload(categoryid) {
        var that = this;
        var mytree = this.treeFullcategories;
        var data = mytree.data;
        AjaxDHX.get("/CategoriesManager/datatreeFullcategories")
            .then(function (res) {
                switch (res.msgid) {
                    case 200: // 正常获取数据
                        data.parse(res.data);
                        break;
                    case 201: // 获取空数据
                        // MessageDHX({
                        //     text: res.msg,
                        //     expire: 1000,
                        // });
                        data.parse(res.data);
                        // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                        var sel = that.treeFullcategories.selection.getId(); // 原来选中的节点
                        mytree.selection.remove(); // 清除原来的选中
                        if (categoryid && data.exists(categoryid)) {
                            // 预置了要选中的节点，且该节点存在，则选中它
                            mytree.selection.add(categoryid);
                        } else if (sel) {
                            // 否则，选中原来的值
                            mytree.selection.add(sel);
                        } else {
                            // 原来没有选中，则自动选中第1个节点
                            let categoryid = data.getId(0);
                            mytree.selection.add(categoryid);
                            that.gridSubcategories_reload(categoryid);
                            that.gridArticles_reload(categoryid);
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
            tabAutoWidth: true,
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
                    header: [{ text: "No.", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 70,
                    id: "creator",
                    header: [{ text: "作者", align: "center" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.creator == undefined ? '' : row.creator['realname'];
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
            ],
        });
        return mygrid;
    },
    gridArticles_event() {

    },
    gridArticles_reload(categoryid) {
        var that = this;
        var categoryid, keywords;
        categoryid = categoryid;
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
        AjaxDHX.get("/CategoriesManager/datagridArticles", {
            categoryid: categoryid,
            keywords: "",
        })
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
                    case 101: // 未传入参数 keywords
                        AlertDHX({
                            header: "keywords",
                            text: res.msg,
                            buttons: ["关闭"],
                        });
                        break;
                    case 200: // 正常获取数据
                    case 201: // 获取空数据
                        // MessageDHX({
                        //     text: res.msg,
                        //     expire: 1000,
                        // });
                        that.datagridArticles.parse(res.data);
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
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
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridSubcategories.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 100,
                    id: "name",
                    header: [{ text: "类别名称", align: "center" }],
                    align: "left",
                },
                {
                    width: 80,
                    id: "isenable",
                    header: [{ text: "启用", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return (row.isenable == "y") ? "已启用" : "未启用";
                    },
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
    gridSubcategories_reload(categoryid) {
        var that = this;
        var categoryid, keywords;
        categoryid = categoryid;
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
        AjaxDHX.get("/CategoriesManager/datagridSubcategories", {
            categoryid: categoryid,
            keywords: "",
        })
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
                    case 101: // 未传入参数 keywords
                        AlertDHX({
                            header: "keywords",
                            text: res.msg,
                            buttons: ["关闭"],
                        });
                        break;
                    case 200: // 正常获取数据
                    case 201: // 获取空数据
                        that.datagridSubcategories.parse(res.data);
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
});

export {
    LayoutCategoriesManager
}
