/* 我的 */
import 'default-passive-events';
import { Layout as LayoutDHX } from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { layoutMinePersonal } from './layoutMinePersonal';
import { layoutMineArticles } from './layoutMineArticles';
import { layoutMineAlbums } from './layoutMineAlbums';
import { layoutMineCategories } from './layoutMineCategories';
import { layoutMyHomework } from './layoutMineHomework';


var LayoutMineManager = ({
    // 0
    layoutMineManager: null,
    // 1
    sidebarTopics: null,
    init(){
        this.layoutMineManager = this.layoutMineManager_create()
        this.layoutMineManager_event()
        this.layoutMineManager_reload()
        return this.layoutMineManager;
    },
    reload(){
        layoutMinePersonal.reload()
    },
    layoutMineManager_create() {
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows:[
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
    layoutMineManager_event() {

    },
    layoutMineManager_reload() {
        // sidebarTopics
        this.sidebarTopics = this.sidebarTopics_create()
        this.sidebarTopics_event()
        this.sidebarTopics_reload()
        this.layoutMineManager.getCell("sidebarMine").attach(this.sidebarTopics)
    },
    sidebarTopics_create(){
        var mysidebar = new SidebarDHX(null, {
            css: "dhx_widget--border_right",
            collapsed: false,
            width: 120,
            data: [
                {
                    id: "toggle",
                    icon: "dxi dxi-chevron-double-left",
                    css: "dhx_widget--border_bottom"
                },
                {
                    id: "personal",
                    value: "个人",
                    icon: "iconfont icon-geren"
                },
                {
                    id: "articles",
                    value: "文章",
                    icon: "iconfont icon-wenzhang2",
                },
                {
                    id: "albums",
                    value: "文集",
                    icon: "iconfont icon-jihe",
                },
                {
                    id: "homework",
                    value: "课程作业",
                    icon: "dxi dxi-format-align-left",
                    // html: '<span class="mdi-newspaper"></span>',
                },
                {
                    id: "categories",
                    value: "类别树",
                    icon: "iconfont icon-tree",
                },
                {
                    id: "custom",
                    value: "个性化",
                    icon: "iconfont icon-gexinghua",
                    disabled: true
                }
            ]
        });
        return mysidebar;
    },
    sidebarTopics_event(){
        var that = this;
        var myevents = this.sidebarTopics.events;
        that.sidebarTopics.select("personal");
        that.layoutMineManager.getCell("layoutMineright").attach(layoutMinePersonal);
        myevents.on("click", function (id) {
            if(id!="toggle"){
                that.sidebarTopics.select(id)
            }
            switch (id) {
                case "toggle":
                    var toggleItem = this.data.getItem("toggle");
                    this.toggle();
                    toggleItem.icon = this.config.collapsed
                        ? "dxi dxi-chevron-double-right"
                        : "dxi dxi-chevron-double-left";
                    break;
                case "personal":
                    // LayoutMinePersonal.reload() // 以前的代码import整个类，这是调用刷新的接口
                    that.layoutMineManager.getCell("layoutMineright").attach(layoutMinePersonal);
                    break;
                case "articles":
                    // LayoutMineArticles.reload()
                    that.layoutMineManager.getCell("layoutMineright").attach(layoutMineArticles);
                    break;
                case "albums":
                    // LayoutMineAlbums.reload()
                    that.layoutMineManager.getCell("layoutMineright").attach(layoutMineAlbums);
                    break;
                case "homework":
                    // LayoutMineHomework.reload()
                    that.layoutMineManager.getCell("layoutMineright").attach(layoutMyHomework);
                    break;
                case "categories":
                    // LayoutMineCategories.reload()
                    that.layoutMineManager.getCell("layoutMineright").attach(layoutMineCategories);
                    break;
                default:
                    that.select(id);
            }
        });
    },
    sidebarTopics_reload(){

    },
})

var layoutMineManager = LayoutMineManager.init()
var sidebarTopics = LayoutMineManager.sidebarTopics

export{
    layoutMineManager,
    sidebarTopics
}
