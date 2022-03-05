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
var LayoutTrees = ({
    layoutTrees: null,
    toolbarCategories: null,
    treeFullcategories: null,
    tabbarSub: null,
    gridSubcategories: null,
    gridArticles: null,
    datatreeFullcategories: new TreeCollection(),
    datagridSubcategories: new DataCollection(),
    datagridArticles: new DataCollection(),
    
    
    init(){
        // layout
        this.layoutTrees = this.layoutTrees_create()
        // toolbar
        this.toolbarCategories = this.toolbarCategories_create()
        this.toolbarCategories_events()
        this.layoutTrees.getCell("trees_title").attach(this.toolbarCategories);
        // tree
        this.treeFullcategories = this.treeFullcategories_create()
        this.treeFullcategories_event()
        this.treeFullcategories_reload()
        this.layoutTrees.getCell("trees_list").attach(this.treeFullcategories);
        // tabbar  
        this.tabbarSub = this.tabbarSub_create()
        this.layoutTrees.getCell('trees_html').attach(this.tabbarSub);
        // Grid
        this.gridSubcategories = this.gridSubcategories_create()
        this.tabbarSub.getCell('subcategories').attach(this.gridSubcategories);
        this.gridArticles = this.gridArticles_create()
        this.tabbarSub.getCell('articles').attach(this.gridArticles);
        return this.layoutTrees;
    },
    layoutTrees_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    id: "trees_question",
                    resizable: true,
                    width: "300",
                    rows:[
                        {
                            id: "trees_title",
                            height: "content",
                        },
                        {
                            id: "trees_list",
                        },
                        {
                            id: "trees_navigator",
                        }
                    ]
                },
                {
                    id: "trees_body",
                    rows: [
                        {
                            id: "trees_content",
                            cols: [
                                {id: "trees_html"},
                            ]
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    toolbarCategories_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bordered",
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
                    icon: "iconfont icon-qingkong",          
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
        myevents.on("afterSelect", function (id) {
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
                default:
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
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
        
        // 2. 根据若找到，

        // 否则，展开第1个有子节点的父节点
    },
    tabbarSub_create() {
        var views = [
            { tab: "文章", id: "articles" },
            { tab: "子类别", id: "subcategories" },
            { tab: "管理", id: "manage" },// 不知道有用没，先留着
            ];
            var mytabbar = new TabbarDHX(null, {
                mode: "top",
                views: views,
        });
        return mytabbar;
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
                {
                    minWidth: 125,
                    id: "adminrealname",
                    header: [{ text: "管理员", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    id: "remark",
                    header: [{ text: "说明" }],
                },
            ],
        });
        return mygrid;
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
        AjaxDHX.get("/categories/datagridSubcategories", {
            treesid: treesid,
            // keywords: keywords,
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
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    that.datagridSubcategories.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getSelectedId_treeFullcategories() {
        var mytree = this.treeFullcategories;
        var selection = mytree.selection;
        return selection.getId();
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
    gridArticles_reload() {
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
        // AjaxDHX.get("/categories/datagridArticles", {
        //     treesid: treesid,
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
})


var layoutTrees = LayoutTrees.init()

export{
    layoutTrees
}