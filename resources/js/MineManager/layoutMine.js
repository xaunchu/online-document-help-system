/* 查看 */
import 'default-passive-events';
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
    sidebarTopics: null,
    init(){
        // layout
        this.layoutMine = this.layoutMine_create()
        // sidebarTopics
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
                    id: "personalhomepage",
                    value: "个人",
                    icon: "iconfont icon-geren"
                },
                {
                    id: "myarticles",
                    value: "我的文章",
                    icon: "iconfont icon-wenzhang2",
                },
                {
                    id: "myalbums",
                    value: "我的文集",
                    icon: "iconfont icon-jihe",
                },
                {
                    id: "collectalbums",
                    value: "收藏文集",
                    icon: "iconfont icon-jihe1",
                },
                {
                    id: "mytrees",
                    value: "类别树",
                    icon: "iconfont icon-tree",
                    // disabled: true
                },
                {
                    id: "submit",
                    value: "提交",
                    icon: "iconfont icon-tijiao"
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
        that.sidebarTopics.select("personalhomepage");
        that.layoutMine.getCell("layoutMineright").attach(layoutMinepersonal);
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
                    that.layoutMine.getCell("layoutMineright").attach(layoutMinesubmit);
                    break;
                default:
                    that.select(id);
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