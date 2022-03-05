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


import { layoutMinepersonal } from './layoutMinepersonal';
import { layoutMinearticles } from './layoutMinearticles';
import { layoutMinemyalbums } from './layoutMinemyalbums';
import { layoutMinecollectalbums } from './layoutMinecollectalbums';
import { layoutMinetrees } from './layoutMinetrees';
import { layoutMinesubmit } from './layoutMinesubmit';

var LayoutMine = ({
    layoutMine: null,
    titleMenu: null,
    sidebarTopics: null,
    init(){
        // layout
        this.layoutMine = this.layoutMine_create()
        // titleMenu
        this.titleMenu = this.titleMenu_create()
        this.titleMenu_load()
        this.layoutMine.getCell("titleMenubar").attach(this.titleMenu);
        // 左侧标签
        this.sidebarTopics = this.sidebarTopics_create()
        this.sidebarTopics_event()
        this.layoutMine.getCell("sidebarMine").attach(this.sidebarTopics)
        return this.layoutMine;
    },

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
            width: 115,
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
                    "value": "我的文章",
                    "icon": "iconfont icon-wenzhang-copy",
                },
                {
                    "id": "myalbums",
                    "value": "我的文集",
                    "icon": "iconfont icon-wenji",
                },
                {
                    "id": "collectalbums",
                    "value": "收藏文集",
                    "icon": "iconfont icon-wenji",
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
        var that = this;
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
                that.layoutMine.getCell("layoutMineright").attach(layoutMinepersonal);
                break;
            case "myarticles":
                that.layoutMine.getCell("layoutMineright").attach(layoutMinearticles);
                break;
            case "myalbums":
                that.layoutMine.getCell("layoutMineright").attach(layoutMinemyalbums);
                break;
            case "collectalbums":
                that.layoutMine.getCell("layoutMineright").attach(layoutMinecollectalbums);
                break;
            case "mytrees":
                that.layoutMine.getCell("layoutMineright").attach(layoutMinetrees);
                break;
            case "submit":
                // that.submitWindow.show();
                that.layoutMine.getCell("layoutMineright").attach(layoutMinesubmit);
                break;
            default:
                this.select(id);
                //that.reloadQuestions();
        }
        });
        
        myevents.on("Load", function (id){
            that.layoutMine.getCell("layoutMineright").attach(layoutMinepersonal);
        })
    },
})


var layoutMine = LayoutMine.init()

export{
    layoutMine
}