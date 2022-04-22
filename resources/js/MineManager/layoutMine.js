/* 查看 */
import 'default-passive-events';
import { Layout as LayoutDHX } from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { LayoutMinepersonal } from './layoutMinepersonal';
import { LayoutMinearticles } from './layoutMinearticles';
import { LayoutMinemyalbums } from './layoutMinemyalbums';
import { LayoutMinecollectalbums } from './layoutMinecollectalbums';
import { LayoutMinetrees } from './layoutMinetrees';
import { LayoutMinesubmit } from './layoutMinesubmit';

var LayoutMine = ({
    layoutMine: null,
    sidebarTopics: null,
    layoutMinepersonal: null,
    layoutMinearticles: null,
    layoutMinemyalbums: null,
    layoutMinecollectalbums: null,
    layoutMinetrees: null,
    layoutMinesubmit: null,
    init(){
        // layout
        this.layoutMine = this.layoutMine_create()
        // child layout
        this.layoutMinepersonal = LayoutMinepersonal.init()
        this.layoutMinearticles = LayoutMinearticles.init()
        this.layoutMinemyalbums = LayoutMinemyalbums.init()
        this.layoutMinecollectalbums = LayoutMinecollectalbums.init()
        this.layoutMinetrees  = LayoutMinetrees.init()
        this.layoutMinesubmit = LayoutMinesubmit.init()
        // sidebarTopics
        this.sidebarTopics = this.sidebarTopics_create()
        this.sidebarTopics_event()
        this.layoutMine.getCell("sidebarMine").attach(this.sidebarTopics)
        return this.layoutMine;
    },
    reload(){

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
        that.layoutMine.getCell("layoutMineright").attach(this.layoutMinepersonal);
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
                    LayoutMinepersonal.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinepersonal);
                    break;
                case "myarticles":
                    LayoutMinearticles.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinearticles);
                    break;
                case "myalbums":
                    LayoutMinemyalbums.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinemyalbums);
                    break;
                case "collectalbums":
                    LayoutMinecollectalbums.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinecollectalbums);
                    break;
                case "mytrees":
                    LayoutMinetrees.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinetrees);
                    break;
                case "submit":
                    LayoutMinesubmit.reload()
                    that.layoutMine.getCell("layoutMineright").attach(that.layoutMinesubmit);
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


export{
    LayoutMine,
}