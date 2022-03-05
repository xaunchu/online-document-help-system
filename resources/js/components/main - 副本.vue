<template>
  <html lang="zh-cn">
  <link rel="stylesheet" href="../../../public/assets/mine/editor.md/css/editormd.css" />
  <div style="display: flex; height: 100%">
    <!-- <div ref="refsidebarTopics"></div> -->
    <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
    <!-- <div id="tabbar" style="height: 400px; width: 800px; margin: 0 auto; padding-top: 20px;"></div> -->
  </div>
  </html>
</template>
<script type="module", src="https://cdn.bootcss.com/jquery/1.11.3/jquery.min.js"></script>
<script type="module", src="../../../public/assets/mine/editor.md/editormd.js"></script>
<script type="module", src="../../../public/assets/mine/editor.md/editormd.min.js"></script>
<script type="module", src="../../../public/assets/mine/editor.md/lib/marked.min.js"></script>
<script type="module", src="../../../public/assets/mine/editor.md/lib/prettify.min.js"></script>
<script>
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

function templateQuestions(item) {
  var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
    " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
  var template = '<div class="list_item">';
  template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
  template = template + "</div>";
  return template;
}
function getDate() {
    const formatValue = formatSelect.value;
    calendar.config.dateFormat = formatValue;
    resultArea.value = calendar.getValue();
}
var that;
var docsFile = "./docs-copy/"
export default {
  name: "layoutF",
  data: () => ({
    layoutF: null,
    sidebarTopics: null,
    toolbarQuestions: null,
    listQuestions: null,
    htmlDetail: null,
    tabbarFull: null,
    datatreeFullcategories: new TreeCollection(),
    datagridSubcategories: new DataCollection(),
    datagridArticles: new DataCollection(),
    datagridMyarticles: new DataCollection(),
    datatoolbarMyalbums: new TreeCollection(),
    datagridMyalbums: new DataCollection(),
    datatoolbarMyalbumcatalog: new TreeCollection(),
    datagridMyalbumcatalog: new DataCollection(),
    datatoolbarCollectalbums: new TreeCollection(),
    datagridCollectalbums: new DataCollection(),
    datatoolbarCollectalbumcatalog: new TreeCollection(),
    datagridCollectalbumcatalog: new DataCollection(),
  }),
  mounted() {
    that = this;
    // main layout
    this.layoutF = this.layoutTopcontainer_create(
      this.$refs.reflayoutTopcontainer
    );
    // 查看
    if(true){
      // layout
      this.layoutLookup = this.layoutLookup_create()
      // sidebar-right
      this.sidebarArticletools = this.sidebarArticletools_create()
      this.layoutLookup.getCell("lookup_righttool").attach(this.sidebarArticletools);
      // toolbar
      this.toolbarQuestions = this.toolbarQuestions_create()
      this.toolbarQuestions_events()
      this.layoutLookup.getCell("lookup_questiontitle").attach(this.toolbarQuestions);
      // list
      this.listQuestions = this.listQuestions_create()
      this.listQuestions.data.load(docsFile + 'list.json');
      this.listQuestions_events()
      this.layoutLookup.getCell("lookup_questionlist").attach(this.listQuestions);
    }

    // 类别
    if(true){
      // layout
      this.layoutCategory = this.layoutCategory_create()
      // toolbar
      this.toolbarCategories = this.toolbarCategories_create()
      this.layoutCategory.getCell("category_title").attach(this.toolbarCategories);
      this.toolbarCategories_events()
      this.layoutCategory.getCell("category_title").attach(this.toolbarCategories);
      // tree
      this.treeFullcategories = this.treeFullcategories_create()
      this.treeFullcategories_event()
      this.treeFullcategories_reload()
      this.layoutCategory.getCell("category_list").attach(this.treeFullcategories);
      // tabbar  
      this.tabbarSub = this.tabbarSub_create()
      this.layoutCategory.getCell('category_html').attach(this.tabbarSub);
      // Grid
      this.gridSubcategories = this.gridSubcategories_create()
      this.tabbarSub.getCell('subcategories').attach(this.gridSubcategories);
      this.gridArticles = this.gridArticles_create()
      this.tabbarSub.getCell('articles').attach(this.gridArticles);
    }
    
    // 排行榜
    if(true){
      // layout
      if(true){
        this.layoutRank = new LayoutDHX(null, {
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
        this.list_rank_full = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_full.data.load(docsFile + 'list.json');
        
        this.list_rank_full.events.on("click", function (id) {
          that.list_rank_full.setFocus(id);
        });
        
        this.list_rank_cite = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_cite.data.load(docsFile + 'list.json');

        this.list_rank_comment = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_comment.data.load(docsFile + 'list.json');

        this.list_rank_like = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_like.data.load(docsFile + 'list.json');

        this.layoutRank.getCell("rank_full").attach(this.list_rank_full);
        this.layoutRank.getCell("rank_cite").attach(this.list_rank_cite);
        this.layoutRank.getCell("rank_comment").attach(this.list_rank_comment);
        this.layoutRank.getCell("rank_like").attach(this.list_rank_like);
      }
    }

    
    // 我的
    if(true){
      // layoutMine
      this.layoutMine = this.layoutMine_create()
      // titleMenu
      this.titleMenu = this.titleMenu_create()
      this.titleMenu_load()
      this.layoutMine.getCell("titleMenubar").attach(this.titleMenu);
      // 左侧标签
      this.sidebarTopics = this.sidebarTopics_create()
      this.sidebarTopics_event()
      this.layoutMine.getCell("sidebarMine").attach(this.sidebarTopics)
      // 个人
      if(true){
        // layoutMinepersonal
        this.layoutMinepersonal = this.layoutMinepersonal_create()
        /// toptoolbar
        this.toptoolbar = this.toptoolbar_create()
        this.toptoolbar.data.load("/assets/mine/menubar.json")
        this.layoutMinepersonal.getCell("menuu").attach(this.toptoolbar)
        /// tabbarMinepersonal
        this.tabbarMinepersonal = this.tabbarMinepersonal_create()
        this.layoutMinepersonal.getCell("mydata").attach(this.tabbarMinepersonal)
        /// ribbonMinepersonal
        this.ribbonMinepersonal = this.ribbonMinepersonal_create()
        this.layoutMinepersonal.getCell("ribbonbar").attach(this.ribbonMinepersonal)
      }
      // 文章
      if(true){
        this.layoutMinearticles = this.layoutMinearticles_create()
        this.gridMyarticles = this.gridMyarticles_create()
        this.gridMyarticles_reload()
        this.layoutMinearticles.getCell("gridMyarticles").attach(this.gridMyarticles)
      }
      // 文集
      if(true){
        /* 我的文集 */
        // layoutMinemyalbums
        this.layoutMinemyalbums = this.layoutMinemyalbums_create()
        this.toolbarMyalbums = this.toolbarMyalbums_create()
        this.toolbarMyalbums_reload()
        this.toolbarMyalbums_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbums").attach(this.toolbarMyalbums)
        this.toolbarMyalbumcatalog = this.toolbarMyalbumcatalog_create()
        this.toolbarMyalbumcatalog_reload()
        this.toolbarMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbumcatalog").attach(this.toolbarMyalbumcatalog)
        // gridMyalbums
        this.gridMyalbums = this.gridMyalbums_create()
        this.gridMyalbums_reload()
        this.gridMyalbums_event()
        this.layoutMinemyalbums.getCell("gridMyalbums").attach(this.gridMyalbums)
        this.paginationMyalbums = this.paginationMyalbums_create()
        this.layoutMinemyalbums.getCell("paginationMyalbums").attach(this.paginationMyalbums)
        // gridMyalbumcatalog
        this.gridMyalbumcatalog = this.gridMyalbumcatalog_create()
        this.gridMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("gridMyalbumcatalog").attach(this.gridMyalbumcatalog)
        // this.paginationMyalbumcatalog = this.paginationMyalbumcatalog_create()
        // this.layoutMinemyalbums.getCell("paginationMyalbumcatalog").attach(this.paginationMyalbumcatalog)
        // windowArticleLookup
        this.layoutArticleLookup = this.layoutArticleLookup_create()
        /* 收藏文集 */
        // layoutMinecollectalbums
        this.layoutMinecollectalbums = this.layoutMinecollectalbums_create()
        this.toolbarCollectalbums = this.toolbarCollectalbums_create()
        this.toolbarCollectalbums_reload()
        this.layoutMinecollectalbums.getCell("toolbarCollectalbums").attach(this.toolbarCollectalbums)
        this.toolbarCollectalbumcatalog = this.toolbarCollectalbumcatalog_create()
        this.toolbarCollectalbumcatalog_reload()
        this.layoutMinecollectalbums.getCell("toolbarCollectalbumcatalog").attach(this.toolbarCollectalbumcatalog)
        // gridCollectalbums
        this.gridCollectalbums = this.gridCollectalbums_create()
        this.gridCollectalbums_reload()
        this.gridCollectalbums_event()
        this.layoutMinecollectalbums.getCell("gridCollectalbums").attach(this.gridCollectalbums)
        this.paginationCollectalbums = this.paginationCollectalbums_create()
        this.layoutMinecollectalbums.getCell("paginationCollectalbums").attach(this.paginationCollectalbums)
        // gridCollectalbumcatalog
        this.gridCollectalbumcatalog = this.gridCollectalbumcatalog_create()
        this.gridCollectalbumcatalog_event()
        this.layoutMinecollectalbums.getCell("gridCollectalbumcatalog").attach(this.gridCollectalbumcatalog)
        
      }
      // 树
      // if(true){
      //   this.layoutMinetrees = this.layoutMinetrees_create()
      //   this.treegridMytrees = this.treegridMytrees_create()
      //   this.treegridMytrees_reload()
      //   this.treegridMytrees.collapseAll();
      //   this.layoutMinetrees.getCell("treegridMytrees").attach(this.treegridMytrees)
      //   this.paginationMytrees = this.paginationMytrees_create()
        // this.layoutMinetrees.getCell("paginationMytrees").attach(this.paginationMytrees)
      // }
      // 提交
      if(true){
        // layoutMinesubmit
        this.submitWindow = this.submitWindow_create()
        this.layoutMinesubmit = this.layoutMinesubmit_create()
        this.submitForm = this.submitForm_create()
        this.listQuestions_events()
        this.layoutMinesubmit.getCell("name").attach(this.submitForm);
        // this.layoutMinesubmit.getCell("sub").attachHTML(editor);
        that.submitWindow.attach(that.layoutMinesubmit);
      }
    }
    
    
    // 论坛
    if(true){
      // layout
      this.layoutForum = this.layoutForum_create()
    }

    // tabbar
    if(true){
      this.tabbarFull = this.tabbarFull_create()
      this.tabbarFull.getCell("home_lookup").attach(this.layoutLookup); 
      this.tabbarFull.getCell("home_category").attach(this.layoutCategory); 
      this.tabbarFull.getCell("home_rank").attach(this.layoutRank);
      this.tabbarFull.getCell("home_mine").attach(this.layoutMine);
      this.tabbarFull.getCell("home_forum").attach(this.layoutForum);
    }
    this.layoutF.getCell("main_layout").attach(this.tabbarFull);
  },
  methods: {
    layoutTopcontainer_create(ref) {
      var mylayout = new LayoutDHX(ref, {
        type: "line",
        rows:[
          {
            id: "main_layout",
          },
      ]
      });
      return mylayout;
    },
    tabbarFull_create(){
      var mytabbar = new TabbarDHX(null, {
        // css: "dhx_widget--bordered",
        mode: "top",
        css: "dhx_widget--bordered",
        views: [
            // {
            //   id: "logo",
            //   type: "customHTML",
            //   css: "dhx_demo-sidebar__logo",
            //   html: "<img src='./assets/img/logo.svg' alt='dhtmlxLogo'>",
            // },
            { id:"home_lookup", tab: "查看" },
            { id:"home_category", tab: "类别" },
            { id:"home_rank", tab: "排行榜" },
            { id:"home_mine", tab: "我的" },
            { id:"home_forum", tab: "论坛" },
          ]
      });
      return mytabbar;
    },
    // 查看
    layoutLookup_create() {
      var mylayout = new LayoutDHX(null, {
          type: "line",
          cols:[
            {
              id: "lookup_question",
              resizable: true,
              width: "300",
              rows:[
                {
                  id: "lookup_questiontitle",
                  height: "content",
                },
                {
                  id: "lookup_questionlist",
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
                  cols: [
                    {id: "html"},
                    {id: "lookup_righttool", width:"content"}
                  ]
                }
              ]
            }
          ]
        });
      return mylayout;
    },
    sidebarArticletools_create() {
      var mysidebar = new SidebarDHX(null, {
        css: "dhx_widget--border_right",
        collapsed: true,
      });
      mysidebar.data.load("/widget/lookup_right_tool.json");
      mysidebar.events.on("click", function (id) {
        switch (id) {
          case "article_site":
            // this.popup = new PopupDHX({
            //   css: "dhx_widget--bordered",
            // });
            // this.popup.attachHTML("<div style='padding: 16px; text-align: center'>Hi there, <br/> welcome to DHTMLX-vue popup sample</div>");
            // that.popup.Show()
          default:
            this.select(id);
            that.reloadQuestions();
        }
      });
      return mysidebar;
    },
    toolbarQuestions_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered",
        data: [
          {
            id:"search",
            type: "input",
            icon: " iconfont icon-sousuo", 
            placeholder:"请输入关键字",
            // value: "",
            tooltip: "通过关键字筛选"
          },
          {
            id:"clear",
            icon: "iconfont icon-qingkong",          
            value:"清除"
          }
        ],
      });
      return mytoolbar;
    },
    toolbarQuestions_events() {
      var myevents = this.toolbarQuestions.events
      myevents.on("inputChange",function(id,newvalue){
        if(id=="search"){
          that.listQuestions.data.filter(function(item){
            return item.title.includes(newvalue);
          });
        }else{
          that.listQuestions.data.filter();
        }
      });
      myevents.on("click",function(id){
        if(id=="clear"){
          this.setState({search:""});
          that.reloadQuestions();
        }
      });
    },
    listQuestions_create() {
      var mylist = new ListDHX(null, {
        css: "dhx_widget--bordered",
        template: templateQuestions
      });
      mylist.scrollView.config.enable = true;
      mylist.scrollView.config.autoHide = false;
      return mylist;
    },
    listQuestions_events() {
      var myevents = this.listQuestions.events
      myevents.on("click", function (id) {
        that.listQuestions.setFocus(id);
        that.reloadDetail(that.layoutLookup, id);
      });
    },
    // 类别
    layoutCategory_create() {
      var mylayout = new LayoutDHX(null, {
        type: "line",
        cols:[
          {
            id: "category_question",
            resizable: true,
            width: "300",
            rows:[
              {
                id: "category_title",
                height: "content",
              },
              {
                id: "category_list",
              },
              {
                id: "category_navigator",
              }
            ]
          },
          {
            id: "category_body",
            rows: [
              {
                id: "category_content",
                cols: [
                  {id: "category_html"},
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
            id:"category_search",
            type: "input",
            icon: " iconfont icon-sousuo", 
            placeholder:"请输入关键字",
            // value: "",
            tooltip: "通过关键字筛选"
          },
          {
            id:"category_clear",
            icon: "iconfont icon-qingkong",          
            value:"清除"
          }
        ],
      });
      return mytoolbar;
    },
    toolbarCategories_events() {
      var myevents = this.toolbarCategories.events;
      myevents.on("inputChange",function(id,newvalue){
        if(id=="category_search"){
          that.listCategories.data.filter(function(item){
            return item.title.includes(newvalue);
          });
        }else{
          that.listCategories.data.filter();
        }
      });
      myevents.on("click",function(id){
        if(id=="category_clear"){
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
    treeFullcategories_reload(categoryid) {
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
              if (categoryid && data.exists(categoryid)) {
                // 预置了要选中的节点，且该节点存在，则选中它
                mytree.selection.add(categoryid);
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
            id: "categoryname",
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
      var categoryid, keywords;
      categoryid = this.getSelectedId_treeFullcategories();
      if (!categoryid) {
        alert("未选中类别");
        return;
      }
      // keywords = this.toolbarSubcategories.getState("keywords");
      // if (keywords) {
      //   if (keywords.length > 32) {
      //     keywords = keywords.substr(0, 31);
      //     MessageDHX({
      //       text: "搜索关键字最大32个字符，超过部分被忽略！",
      //       expire: 1000,
      //     });
      //   }
      // } else {
      //   keywords = "";
      // }
      AjaxDHX.get("/categories/datagridSubcategories", {
        categoryid: categoryid,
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
            id: "category",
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
      var categoryid, keywords;
      categoryid = this.getSelectedId_treeFullcategories();
      if (!categoryid) {
        alert("未选中类别");
        return;
      }
      // keywords = this.toolbarSubcategories.getState("keywords");
      // if (keywords) {
      //   if (keywords.length > 32) {
      //     keywords = keywords.substr(0, 31);
      //     MessageDHX({
      //       text: "搜索关键字最大32个字符，超过部分被忽略！",
      //       expire: 1000,
      //     });
      //   }
      // } else {
      //   keywords = "";
      // }
      AjaxDHX.get("/categories/datagridArticles", {
        categoryid: categoryid,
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
              that.datagridArticles.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    // 我的
    layoutMine_create() {
      var mylayout = new LayoutDHX(null, {
        type: "none",
        rows:[
          {
            id: "titleMenubar",
            hearder:"个人空间",
            width: "100%",
            height:"content"
          },
          {
            id:"belowtitle",
            cols:[
              {
                id:"sidebarMine",
                width: "content" ,
              },
              {
                id: "layoutMineright"
              },
            ]
          }
        ]
      });
      return mylayout;
    },
    titleMenu_create(){
      var mymenu = new MenuDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
      });
      return mymenu;
    },
    titleMenu_load(){
      this.titleMenu.data.load("/assets/mine/titleMenu.json");
    },
    sidebarTopics_create(){
      var mysidebar = new SidebarDHX(null, {
        css: "dhx_widget--border_right",
        collapsed: false,
        width: 100,
        data: [
          {
            "id": "toggle",
            "icon": "iconfont icon-weibiaoti535"
          },
          {
            "type": "separator"
          },
          {
            "id": "personalhomepage",
            "value": "个人",
            "icon": "iconfont icon-geren"
          },
          {
            "id": "myarticles",
            "value": "文章",
            "icon": "iconfont icon-wenzhang-copy",
          },
          {
            "id": "albums",
            "value": "文集",
            "icon": "iconfont icon-wenji",
            "items": [
              {
                "id": "myalbums",
                "value": "我的文集",
                "icon": "iconfont icon-wenji",
              },{
                "id": "collectalbums",
                "value": "收藏文集",
                "icon": "iconfont icon-wenji",
              }
            ]
          },
          {
            "id": "mytrees",
            "value": "类别树",
            "icon": "iconfont icon-jiegou1",
          },
          {
            "id": "submit",
            "value": "提交",
            "icon": "iconfont icon-shangchuan2"
          }
        ]
      });
      return mysidebar;
    },
    sidebarTopics_event(){
      var myevents = this.sidebarTopics.events;
      myevents.on("load", function(){
        this.select("personalhomepage");
        that.reloadQuestions();
      })
      myevents.on("click", function (id) {
        switch (id) {
          case "toggle":
            var toggleItem = this.data.getItem("toggle");
            this.toggle();
            toggleItem.icon = this.config.collapsed
              ? "iconfont icon-weibiaoti534"
              : "iconfont icon-weibiaoti535";
            break;
          case "personalhomepage":
            that.layoutMine.getCell("layoutMineright").attach(that.layoutMinepersonal);
            break;
          case "myarticles":
            that.layoutMine.getCell("layoutMineright").attach(that.layoutMinearticles);
            break;
          case "myalbums":
            that.layoutMine.getCell("layoutMineright").attach(that.layoutMinemyalbums);
            break;
          case "collectalbums":
            that.layoutMine.getCell("layoutMineright").attach(that.layoutMinecollectalbums);
            break;
          case "mytrees":
            that.layoutMine.getCell("layoutMineright").attach(this.layoutCategory);
            break;
          case "submit":
            // that.submitWindow.show();
            that.layoutMine.getCell("layoutMineright").attach(that.layoutMinesubmit);
            break;
          default:
            this.select(id);
            //that.reloadQuestions();
        }
      });
      
      myevents.on("Load", function (id){
        that.layoutMine.getCell("layoutMineright").attach(that.layoutMinepersonal);
      })
    },
    /// 个人
    layoutMinepersonal_create(){
      var mylayout = new LayoutDHX(null, {
        type: "none",
        rows:[
          {
            id: "menuu",
            type: "none",
            hearder:"个人空间菜单",
            width: "100%",
            height:"content",
          },
          {
            cols: [
              {
                id: "mydata",
                type: "none",
                header: "数据统计",
                height:"content",
                width: "51.7%",
                collapsable: true,
                resizable: true,
              },
              { 
                id: "quickadd",
                header: "快速添加",
                // type: "none", 
                collapsable: false ,
                rows:[
                  {
                    id: "ribbonbar", 
                    height:"content",
                    width: "content",
                  },
                  {
                    id: "addcontext", 
                    height: "content",
                    width: "100%",           
                    html: "<textarea rows='12' cols='60' style='font-size: 15px; line-height: 1.6;'>&nbsp&nbsp记录此刻的想法……</textarea>"          
                  }
                ]
              }
            ]
          }
        ]
      })
      return mylayout;
    },
    toptoolbar_create(){
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.data,
      });
      return mytoolbar;
    },
    tabbarMinepersonal_create(){
      var mytabbar = new TabbarDHX(this.$refs.tabbar, {
        mode: "top",
        css: "dhx_widget--bordered dhx_widget--bg_white",
        views: [
          {
            id: "datachart",
            tab: "统计图",
            html:
              "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/echarts/personaldata.html'></iframe></div> "  
          },
          {
            id: "thumb",
            tab: "获赞",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：9999</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的类别树：《XXXX》 </p></div>",
          },
          {
            id: "comment",
            tab: "评论",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：9999</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的类别树：《XXXX》 </p></div>",
          },
          {
            id: "collect",
            tab: "收藏",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：9999</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的类别树：《XXXX》 </p></div>",
          },
          {
            id: "use",
            tab: "引用",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：9999</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的类别树：《XXXX》</p></div>",
          },
        ],
      });
      return mytabbar;
    },
    ribbonMinepersonal_create(){
      var myribbon = new RibbonDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        data: [
          {
            "type": "block",
            "id": "fileBlock",
            "items": [
              {
                "type": "block",
                "direction": "row",
                "items": [
                  {
                    "value": "新建",
                    "id": "file",
                    "icon": "mdi mdi-file-outline",
                    "size": "small",
                    "ribbonHeight": "auto"
                  },
                  {
                    "id": "folder",
                    "value": "浏览",
                    "icon": "mdi mdi-folder-outline"
                  },
                  {
                    "id": "cloud",
                    "value": "云端",
                    "icon": "mdi mdi-weather-cloudy"
                  },
                  {
                    "id": "save",
                    "value": "保存",
                    "icon": "mdi mdi-content-save"
                  }
                ]
              }
            ]
          }
        ]
      });
      return myribbon;
    },
    layoutMinesubmit_create() {
      var mylayout = new LayoutDHX(this.$refs.reflayoutF, {
        type: "none",
        cols: [
          {
            id: "submit_form",
            width: "275",
            header: "文档信息",
            collapsable: true,
            resizable: true,
            rows: [
              { id: "category", height: "content" },
              { id: "name" },
            ],
          },
          {
            id: "submit_form_content",
            header: "文档内容在线查看/编辑",
            html: "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/editor.html'></iframe></div> ",
            resizable: true
          },
        ],
      });
      return mylayout;
    },
    submitWindow_create() {
      var mywindow = new WindowDHX({
        width: 900,
        height: 700,
        title: "提交文档",
        id: "submit_window",
        closable: true,
      });
      return mywindow;
    },
    /// 文章
    layoutMinearticles_create(){
      var mylayout = new LayoutDHX(null, {
        header: "我的文章",
        cols: [
          {
            id: "gridMyarticles"
          }
        ]
      });
      return mylayout;
    },
    gridMyarticles_create() {
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridMyarticles,
        columns: [
          {
            width: 70,
            id: "cntr",
            header: [{ text: "序号", align: "center" }],
            align: "center",
            template: function (text, row, col) {
              return that.datagridMyarticles.getIndex(row.id) + 1;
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
            id: "title",
            header: [{ text: "标题", align: "left" }],
            align: "left",
          },
          {
            width: 100,
            id: "category",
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
            width: 150,
            id: "modifytime",
            header: [{ text: "修改日期", align: "center" }],
            align: "center",
          },
          {
            autoWidth: true,
            id: "keyword",
            header: [{ text: "关键字", align: "center" }],
            align: "center",
          },
          {
            autoWidth: true,
            id: "remark",
            header: [{ text: "备注", align: "left" }],
            align: "left",
          },
          
        ],
      });
      return mygrid;
    },
    gridMyarticles_reload() {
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
              MessageDHX({
                text: res.msg,
                expire: 2000,
              });
              that.datagridMyarticles.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    //// 我的文集
    layoutMinemyalbums_create(){
      var mylayout = new LayoutDHX(null, {
        cols: [{
            header: "我的文集",
            collapsable: true,
            resizable: true,
            rows: [{
                id: "toolbarMyalbums"
              },
              {
                id: "gridMyalbums"
              },
              {
                id: "paginationMyalbums"
              }
            ],
          },
          {
            header: "目录（双击查看）",
            collapsable: true,
            rows: [{
                id: "toolbarMyalbumcatalog"
              },
              {
              id: "gridMyalbumcatalog"
              },
              {
                id: "paginationMyalbumcatalog"
              }
            ],
          },
          // {
          //   id: "layoutMyalbumsContent",
          // }
        ]
      });
      return mylayout;
    },
    toolbarMyalbums_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.datatoolbarMyalbums,
      });
      return mytoolbar;
    },
    toolbarMyalbums_event() {
      var myevents = this.toolbarMyalbums.events;
      myevents.on("click", function (id, e) {
        var albumids = that.getSelectedIds(that.gridMyalbums);
        switch (id) {
          case "new":
            // that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
            // that.windowMyalbumsInsert_event();
            // that.windowMyalbumsInsert_reload();
            break;
          case "delete":
            if(albumids.length != 0){
              ConfirmDHX({
                header: "确认删除?",
                text: "一旦删除不可恢复，确定要删除此文集吗？",
                buttons: ["取消", "确认"],
              })
              .then(function(id){
                if(id){
                  that.myalbumsDelete(albumids);
                  console.log("已确认删除id为" + albumids + "的文集")
                }
              })
            }
          case "refresh":
            that.gridMyalbums_reload();
            break;
        }
      });
      myevents.on("inputChange", function (id, newValue) {
        switch (id) {
          case "keywords":
            that.gridMyalbums_reload();
            break;
        }
      });
    },
    toolbarMyalbums_reload() {
      var mydata = [
        {
          id: "new",
          // icon: "dxi dxi-plus",
          value: "新建",
          count: 0,
        },
        {
          id: "delete",
          value: "删除",
        },
        {
          type: "separator",
        },
        {
          id: "refresh",
          value: "刷新",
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
      this.datatoolbarMyalbums.parse(mydata);
    },
    gridMyalbums_create(){
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridMyalbums,
        dragMode: "both",
        columns: [
          {
            width: 40,
            id: "cntr",
            header: [{ text: "No.", align: "left" }],
            align: "center",
            template: function (text, row, col) {
              return that.datagridMyalbums.getIndex(row.id) + 1;
            },
          },
          {
            autoWidth: true,
            id: "albumname",
            header: [{ text: "文集名称", align: "center" }],
            align: "left",
          },
          {
            width: 80,
            id: "detail",
            header: [{ text: "详细信息", align: "center" }],
            align: "center",
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridMyalbums_event(){
      var myselection = this.gridMyalbums.selection;
      myselection.events.on("AfterSelect", function(row, col){
        var selectobject = myselection.getCell();
        var id = selectobject.row.id;
        that.gridMyalbumcatalog_reload(id);
      });
    },
    gridMyalbums_reload(){
      AjaxDHX.get("/mine/datagridMyalbums", {})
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
              MessageDHX({
                text: res.msg,
                expire: 1000,
              });
              that.datagridMyalbums.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    paginationMyalbums_create(){
      var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.gridMyalbums.data
      });
      mypagination.setPageSize(20)
      return mypagination;
    },
    toolbarMyalbumcatalog_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.datatoolbarMyalbumcatalog,
      });
      return mytoolbar;
    },
    toolbarMyalbumcatalog_event() {
      var myevents = this.toolbarMyalbumcatalog.events;
      myevents.on("click", function (id, e) {
        var articleids = that.getSelectedIds(that.gridMyalbumcatalog);
        switch (id) {
          // case "insert":
          //   that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
          //   that.windowMyalbumsInsert_event();
          //   that.windowMyalbumsInsert_reload();
          //   break;
          case "delete":
            if(articleids.length != 0){
              ConfirmDHX({
                header: "确认取消收藏?",
                text: "确定要取消收藏此文章吗？",
                buttons: ["取消", "确认"],
              })
              .then(function(id){
                if(id){
                  that.myalbumcatalogDelete(articleids);
                  console.log("已取消收藏id为" + articleids + "的文章")
                }
              })
            }
            break;
          case "refresh":
            that.gridMyalbumcatalog_reload();
            break;
        }
      });
      myevents.on("inputChange", function (id, newValue) {
        switch (id) {
          case "keywords":
            that.gridMyalbumcatalog_reload();
            break;
        }
      });
    },
    toolbarMyalbumcatalog_reload() {
      var mydata = [
        // {
        //   id: "insert",
        //   icon: "dxi dxi-plus",
        //   value: "添加",
        //   count: 0,
        // },
        {
          id: "delete",
          value: "删除",
        },
        {
          type: "separator",
        },
        {
          id: "refresh",
          value: "刷新",
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入查找关键字",
          tooltip:
            "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "dxi dxi-magnify",
        },
      ];
      this.datatoolbarMyalbumcatalog.parse(mydata);
    },
    gridMyalbumcatalog_create(){
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridMyalbumcatalog,
        dragMode: "both",
        columns: [
          {
            width: 40,
            id: "cntr",
            header: [{ text: "No.", align: "left" }],
            align: "center",
            template: function (text, row, col) {
              return that.datagridMyalbumcatalog.getIndex(row.id) + 1;
            },
          },
          {
            width: 70,
            id: "creator",
            header: [{ text: "作者", align: "left" }],
            align: "left",
          },
          {
            autoWidth: true,
            id: "title",
            header: [{ text: "文章标题", align: "left" }],
            align: "left",
          },
          {
            width: 80,
            id: "detail",
            header: [{ text: "详细信息", align: "left" }],
            align: "left",
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridMyalbumcatalog_event(){
      var myevents = this.gridMyalbumcatalog.events;
      myevents.on("cellDblClick", function(row,column,e){
        var id = row.id;
        var title = row.title;
        that.windowArticleLookup = that.windowArticleLookup_create(title);
        that.reloadDetail(that.layoutArticleLookup, id);
        that.windowArticleLookup.attach(that.layoutArticleLookup);
        that.windowArticleLookup.show();
      });
      // var myselection = this.gridMyalbumcatalog.selection;
      // myselection.events.on("AfterSelect", function(row, col){
      //   var selectobject = myselection.getCell();
      //   var id = selectobject.row.id;
      //   var title = selectobject.row.title;
      //   that.windowArticleLookup = that.windowArticleLookup_create(title);
      //   that.reloadDetail(that.layoutArticleLookup, id);
      //   that.windowArticleLookup.attach(that.layoutArticleLookup);
      //   that.windowArticleLookup.show();
      // });
    },
    gridMyalbumcatalog_reload(id){
      AjaxDHX.get("/mine/datagridMyalbumcatalog", {albumid: id})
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
              MessageDHX({
                text: res.msg,
                expire: 1000,
              });
              that.datagridMyalbumcatalog.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    paginationMyalbumcatalog_create(){
      var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.gridMyalbumcatalog.data
      });
      mypagination.setPageSize(20)
      return mypagination;
    },
    windowArticleLookup_create(title){
      var mywindow = new WindowDHX({
        width: 900,
        height: 700,
        title: title,
        id: "submit_window",
        closable: true,
      });
      mywindow.scrollView.config.enable = true;
      return mywindow;
    },
    layoutArticleLookup_create(){
      var mylayout = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "description",
            height: "50",
          },
          {
            cols: [
              {id: "html"},
              {id: "lookup_righttool", width:"content"}
            ]
          }
        ]
      })
      mylayout.getCell("lookup_righttool").attach(this.sidebarArticletools);
      return mylayout;
    },
    //// 收藏文集
    layoutMinecollectalbums_create(){
      var mylayout = new LayoutDHX(null, {
        cols: [{
            header: "我收藏的文集",
            collapsable: true,
            resizable: true,
            rows: [{
                id: "toolbarCollectalbums"
              },
              {
                id: "gridCollectalbums"
              },
              {
                id: "paginationCollectalbums"
              }
            ],
          },
          {
            header: "目录（双击查看）",
            collapsable: true,
            rows: [{
                id: "toolbarCollectalbumcatalog"
              },
              {
              id: "gridCollectalbumcatalog"
              },
              {
                id: "paginationCollectalbumcatalog"
              }
            ],
          },
          // {
          //   id: "layoutCollectalbumsContent",
          // }
        ]
      });
      return mylayout;
    },
    toolbarCollectalbums_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.datatoolbarCollectalbums,
      });
      return mytoolbar;
    },
    toolbarCollectalbums_event() {
      var myevents = this.toolbarMyalbums.events;
      myevents.on("click", function (id, e) {
        var albumids = that.getSelectedIds(this.toolbarMyalbums);
        switch (id) {
          case "insert":
            that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
            that.windowMyalbumsInsert_event();
            that.windowMyalbumsInsert_reload();
            break;
          case "delete":
            that.myalbumsDelete(albumids);
            break;
          case "refresh":
            that.gridMyalbums_reload();
            break;
        }
      });
      myevents.on("inputChange", function (id, newValue) {
        switch (id) {
          case "keywords":
            that.gridMyalbums_reload();
            break;
        }
      });
    },
    toolbarCollectalbums_reload() {
      var mydata = [
        // {
        //   id: "insert",
        //   icon: "dxi dxi-plus",
        //   value: "添加",
        //   count: 0,
        // },
        {
          id: "delete",
          value: "取消收藏",
          count: 0,
        },
        {
          type: "separator",
        },
        {
          id: "refresh",
          value: "刷新",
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
      this.datatoolbarCollectalbums.parse(mydata);
    },
    gridCollectalbums_create(){
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridCollectalbums,
        dragMode: "both",
        columns: [
          {
            width: 40,
            id: "cntr",
            header: [{ text: "No.", align: "left" }],
            align: "center",
            template: function (text, row, col) {
              return that.datagridCollectalbums.getIndex(row.id) + 1;
            },
          },
          {
            autoWidth: true,
            id: "albumname",
            header: [{ text: "文集名称", align: "center" }],
            align: "center",
          },
          {
            width: 80,
            id: "detail",
            header: [{ text: "详细信息", align: "center" }],
            align: "center",
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridCollectalbums_event(){
      var myselection = this.gridCollectalbums.selection;
      myselection.events.on("AfterSelect", function(row, col){
        var selectobject = myselection.getCell();
        var id = selectobject.row.id;
        that.gridMyalbumcatalog_reload(id);
      });
    },
    gridCollectalbums_reload(){
      AjaxDHX.get("/mine/datagridCollectalbums", {})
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
              MessageDHX({
                text: res.msg,
                expire: 1000,
              });
              that.datagridCollectalbums.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    paginationCollectalbums_create(){
      var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.gridCollectalbums.data
      });
      mypagination.setPageSize(20)
      return mypagination;
    },
    toolbarCollectalbumcatalog_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.datatoolbarCollectalbumcatalog,
      });
      return mytoolbar;
    },
    toolbarCollectalbumcatalog_event() {
      var myevents = this.toolbarCollectalbumcatalog.events;
      myevents.on("click", function (id, e) {
        var albumids = that.getSelectedIds();
        switch (id) {
          case "insert":
            that.windowCollectalbumsInsert = that.windowCollectalbumsInsert_create();
            that.windowCollectalbumsInsert_event();
            that.windowCollectalbumsInsert_reload();
            break;
          case "delete":
            that.CollectalbumsDelete(albumids);
            break;
          case "refresh":
            that.gridCollectalbums_reload();
            break;
        }
      });
      myevents.on("inputChange", function (id, newValue) {
        switch (id) {
          case "keywords":
            that.gridMyalbumcatalog_reload();
            break;
        }
      });
    },
    toolbarCollectalbumcatalog_reload() {
      var mydata = [
        {
          id: "insert",
          icon: "dxi dxi-plus",
          value: "添加至我的",
          count: 0,
        },
        {
          type: "separator",
        },
        {
          id: "refresh",
          value: "刷新",
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入查找关键字",
          tooltip:
            "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "dxi dxi-magnify",
        },
      ];
      this.datatoolbarCollectalbumcatalog.parse(mydata);
    },
    gridCollectalbumcatalog_create(){
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridCollectalbumcatalog,
        dragMode: "both",
        columns: [
          {
            width: 40,
            id: "cntr",
            header: [{ text: "No.", align: "left" }],
            align: "center",
            template: function (text, row, col) {
              return that.datagridCollectalbumcatalog.getIndex(row.id) + 1;
            },
          },
          {
            width: 70,
            id: "creator",
            header: [{ text: "作者", align: "left" }],
            align: "left",
          },
          {
            autoWidth: true,
            id: "title",
            header: [{ text: "文章标题", align: "left" }],
            align: "left",
          },
          {
            width: 80,
            id: "detail",
            header: [{ text: "详细信息", align: "left" }],
            align: "left",
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridCollectalbumcatalog_event(){
      var myevents = this.gridCollectalbumcatalog.events;
      myevents.on("cellDblClick", function(row,column,e){
        var id = row.id;
        var title = row.title;
        that.windowArticleLookup = that.windowArticleLookup_create(title);
        that.reloadDetail(that.layoutArticleLookup, id);
        that.windowArticleLookup.attach(that.layoutArticleLookup);
        that.windowArticleLookup.show();
      });
      // var myselection = this.gridCollectalbumcatalog.selection;
      // myselection.events.on("AfterSelect", function(row, col){
      //   var selectobject = myselection.getCell();
      //   var id = selectobject.row.id;
      //   var title = selectobject.row.title;
      //   that.windowArticleLookup = that.windowArticleLookup_create(title);
      //   that.reloadDetail(that.layoutArticleLookup, id);
      //   that.windowArticleLookup.attach(that.layoutArticleLookup);
      //   that.windowArticleLookup.show();
      // });
    },
    gridCollectalbumcatalog_reload(id){
      AjaxDHX.get("/mine/datagridCollectalbumcatalog", {albumid: id})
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
              MessageDHX({
                text: res.msg,
                expire: 1000,
              });
              that.datagridCollectalbumcatalog.parse(res.data);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    paginationCollectalbumcatalog_create(){
      var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.gridCollectalbumcatalog.data
      });
      mypagination.setPageSize(20)
      return mypagination;
    },
    ///树
    layoutMinetrees_create(){
      var mylayout = new LayoutDHX(null, {
        cols: [{
          rows: [
            {
              id: "treeMytrees"
            },
            {
              id: "paginationMytrees"
            }
          ]},
          {
            id: "gridArticles"
          }]
      });
      return mylayout;
    },
    treegridMytrees_create(){
      var mytreegrid = new TreeGridDHX(null, {
          columns: [
            { 
              id: "a", 
              width: 80, 
              header: [{ text: "#" }],
            },
            { 
              id: "value", 
              autoWidth: true, 
              header: [{ text: "Title" }],
            },
          ],
      });
      return mytreegrid;
    },
    treegridMytrees_reload(){
      const dataset = [];
      for (let i = 0; i < 50; i++) {
        const obj = {
          a: i + 1,
          value: "Folder " + (i + 1),
          items: [],
        };
        for (let j = 0; j < 4; j++) {
          obj.items.push({
            a: j + 1,
            value: "Item " + (j + 1),
          });
        }
        dataset.push(obj);
      }
      this.treegridMytrees.data.parse(dataset);
    },
    paginationMytrees_create(){
      var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.treegridMytrees.data
      });
      return mypagination;
    },
    /// 提交
    submitForm_create() {
      var myform = new FormDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        width: "100%",
        template: getDate,
        rows: [
          {
            type: "input",
            label: "作者姓名",
            icon: "dxi-magnify",
            placeholder: "John Doe",
            required: true,
            name: "name",
          },
          {
            type: "select",
            name: "category",
            icon: "dxi-magnify",
            label: "分类",
            required: true,
            options: [
              {value: "null", content: "一般问题"},
              {value: "null", content: "Composer"},
              {value: "null", content: "XAMPP"},
              {value: "null", content: "Laravel"},
              {value: "null", content: "NodeJs"},
              {value: "null", content: "Vue框架"},
              {value: "null", content: "ElementUI"},
              {value: "null", content: "DHTMLX"},
              {value: "null", content: "Git"},
            ]
          },
          {
            type: "datepicker",
            label: "日期",
            required: true,
            name: "date",
          },
          {
            type: "simpleVault",
            required: true,
            label: "上传文件",
            name: "simplevault",
          },
          {
            align: "center",
            cols: [
              {
                type: "button",
                text: "提交",
                size: "medium",
                view: "flat",
                submit: true,
                color: "primary",
              }
            ]
          },
        ],
      });
      return myform;
    },
    submitForm_events() {
      var myevents = this.submitForm.events;
      myevents.on("change", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "change", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("click", id => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "buttonClick", value: id }].concat(this.events);
      });
      myevents.events.on("beforeHide", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeHide", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("afterHide", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterHide", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("beforeShow", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeShow", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("afterShow", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterShow", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("beforeValidate", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeValidate", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("afterValidate", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterValidate", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("beforeChangeProperties", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeChangeProperties", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("afterChangeProperties", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterChangeProperties", value: JSON.stringify(info) }].concat(this.events);
      });
      myevents.events.on("afterSend", () => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterSend", value: "" }].concat(this.events);
      });
      myevents.events.on("beforeSend", () => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeSend", value: "" }].concat(this.events);
      });
      myevents.events.on("blur", (name, value) => {
        const info = JSON.stringify({ value, name });
        const keyId = Math.random();
        this.events = [{ keyId, name: "blur", value: info }].concat(this.events);
      });
      myevents.events.on("focus", (name, value) => {
        const info = JSON.stringify({ value, name });
        const keyId = Math.random();
        this.events = [{ keyId, name: "focus", value: info }].concat(this.events);
      });
      myevents.events.on("keydown", (event, id) => {
        const value = JSON.stringify({event, id});
        const keyId = Math.random();
        this.events = [{ keyId, name: "keydown", value }].concat(this.events);
      });
    },
    layoutForum_create() {
      var mylayout = new LayoutDHX(null, {
        type: "space",
        cols: [
            {
              header: "分区",
              id: "forum_zone",
              width: "200",
              height: "content",
            },
            {
              header: "热帖",
              id: "forum_hot"
            }
          ]
      })
      return mylayout;
    },
    // 通用
    reloadQuestions: function () {
      var url = docsFile + "list.json";
      this.listQuestions.data.removeAll();
      this.listQuestions.data.load(url);
      this.toolbarQuestions.setState({search:""});
    },
    reloadDetail: function (object, id) {
      var selectedQuestion = id;
      var desHTML = "<div>" + selectedQuestion + " TODO </div>";
      object.getCell("description").attachHTML(desHTML);
      var content = "";
      AjaxDHX.get("/article", {id: selectedQuestion})
        .then(function (res) {
          MessageDHX({
            text: res.msg,
            expire: 1000,
          });
          content = res.data['0']['content'] // 这就是文章内容，你可以改成其他的
          console.log(content)
          object.getCell("html").attach(testView);
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    getSelectedQuestion: function () {
      return this.listQuestions.getFocus();
    },
    getSelectedIds(object) {
      var ids = [];
      var cells = object.selection.getCells();
      for (var i = 0; i < cells.length; i++) {
        ids.push(cells[i].row.id);
      }
      return ids;
    },
    myalbumsDelete(albumids) {
      AjaxDHX.delete("/mine/myalbumsDelete", {
        albumids: albumids,
        _token: this.getCSRF(),
      })
      .then(function (res) {
        switch (res.msgid) {
          case 100:
            var field;
            for (field in res.errs) {
              AlertDHX({
                text: res.errs[field].join(","),
                buttons: ["关闭"],
              });
            }
            break;
          case 200:
            MessageDHX({
              text: res.msg,
              expire: 1000,
            });
            // 删除数据
            that.datagridMyalbums.remove(albumids);
            break;
          case 201:
            AlertDHX({
              text: res.msg,
              buttons: ["关闭"],
            });
            break;
        }
      })
      .catch(function (err) {
        console.log(err);
      });
    },
    myalbumcatalogDelete(articleids){
      console.log("readasdsad2")
      AjaxDHX.get("/mine/myalbumcatalogDelete", {
        articleids: articleids,
        // _token: this.getCSRF(),
      })
      .then(function (res) {
        console.log("readasdsad3")
        switch (res.msgid) {
          case 100:
            var field;
            for (field in res.errs) {
              AlertDHX({
                text: res.errs[field].join(","),
                buttons: ["关闭"],
              });
            }
            break;
          case 200:
            MessageDHX({
              text: res.msg,
              expire: 1000,
            });
            // 删除数据
            that.datagridMyalbumcatalog.remove(articleids);
            break;
          case 201:
            AlertDHX({
              text: res.msg,
              buttons: ["关闭"],
            });
            break;
        }
      })
      .catch(function (err) {
        console.log(err);
      });
    }
  },
  beforeDestroy() {},
};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
/* @import "iconfont-tools/asset/font_hiytajitqeu/iconfont.css"; */
@import "dhx-suite-package/codebase/suite.min.css";
@import "//at.alicdn.com/t/font_2848480_ex931iphuf.css";
@import "//at.alicdn.com/t/font_2948614_etj5uzqbdst.css"; /*我*/
@import "//at.alicdn.com/t/font_2946485_pkq3frzhq9r.css";
/* @import "./index.css"; */
</style>
