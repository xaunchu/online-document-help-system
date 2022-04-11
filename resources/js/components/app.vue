<template>
  <html lang="zh-cn">
  <div style="display: flex; height: 100%">
    <!-- <div ref="refsidebarTopics"></div> -->
    <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
    <!-- <div id="tabbar" style="height: 400px; width: 800px; margin: 0 auto; padding-top: 20px;"></div> -->
  </div>
  </html>
</template>
<script>
import 'default-passive-events';
import { ajax as AjaxDHX, message as MessageDHX, TreeCollection } from "dhx-suite-package";
import { Layout as LayoutDHX, Toolbar as ToolbarDHX, Tabbar as TabbarDHX} from "dhx-suite-package";
import { LayoutLookup } from '../LookupManager/layoutLookup';
import { LayoutTrees } from '../TreesManager/layoutTrees';
import { LayoutRank } from '../RankManager/layoutRank';
import { LayoutMine } from '../MineManager/layoutMine'
import { LayoutForum } from '../ForumManager/layoutForum';
import { LayoutAboutUs } from '../AboutUs/layoutAboutUs';

export default {
    name: "layoutFull",
    data: () => ({
        layoutFull: null,
        toolbarBrand: null,
        datatoolbarBrand: new TreeCollection(),
        tabbarFull: null,
        layoutLookup: null,
        layoutTrees: null,
        layoutRank: null,
        layoutMine: null,
        layoutForum: null,
        layoutAboutUs: null,
    }),
    mounted() {
        // main layout
        this.layoutFull = this.layoutTopcontainer_create(this.$refs.reflayoutTopcontainer);
        // child layout
        this.layoutLookup = LayoutLookup.init()
        this.layoutTrees = LayoutTrees.init()
        this.layoutRank = LayoutRank.init()
        this.layoutMine = LayoutMine.init()
        this.layoutForum = LayoutForum.init()
        this.layoutAboutUs = LayoutAboutUs.init()
        // toolbar
        this.toolbarBrand = this.toolbarBrand_create();
        this.toolbarBrand_reload();
        this.toolbarBrand_event();
        this.layoutFull.getCell("toolbarBrand").attach(this.toolbarBrand);
        // tabbar
        this.tabbarFull = this.tabbarFull_create()
        this.tabbarFull_reload()
        this.tabbarFull_event()
        this.layoutFull.getCell("tabbarFull").attach(this.tabbarFull);
    },
    methods: {
        layoutTopcontainer_create(ref) {
            var mylayout = new LayoutDHX(ref, {
                type: "line",
                rows:[
                    {
                        id: "toolbarBrand",
                        height: "content"
                    },
                    {
                        id: "tabbarFull",
                    },
                ]
            });
            return mylayout;
        },
        toolbarBrand_create() { 
            var mytoolbar = new ToolbarDHX(null, {
                data: this.datatoolbarBrand,
            }); 
            return mytoolbar;
        },
        toolbarBrand_reload() {                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
            var that = this; 
            var mydata = [
                {
                    type: "title",
                },
                {
                    type: "title",
                    html: "<div style='font-size: 23px;font-weight: 500;'>在线文档帮助系统</div>"
                },
                {
                    type: "spacer",
                }, 
                {
                    value: "", 
                    icon: "iconfont icon-dotsvertical", 
                    count: 15, 
                    id: "realname", 
                    items: [ 
                        {
                            value:"设置",
                        }, 
                        {
                            value:"切换身份",
                        }, 
                        {
                            value: "我的消息", 
                            count: 15,
                        }, 
                        {
                            value: "前往认证系统", 
                            id: "xauth",
                        }, 
                    ],
                },
                {
                    type: "title",
                },
            ]; 
            this.datatoolbarBrand.parse(mydata); 
            AjaxDHX.get("/users/getinfo")
            .then(function (res) {
                switch (res.msgid) {
                    case 200: //正常获取数据
                        that.datatoolbarBrand.update("realname", {
                            value: res.data.realname, 
                            url: res.data.url,
                        }); 
                        break;
                    case 201: 
                        that.toolbarBrand.setState({
                            realname: res.data.realname,
                        }); 
                        MessageDHX({
                            text: res.msg,
                            expire: 2000,
                        });
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            }); 
        },
        toolbarBrand_event() { 
            var that = this; 
            var myevents = this.toolbarBrand.events; //点击触发事件
            myevents.on("click", function (id, e) {
                switch(id){
                    case "xauth": 
                        if (that.datatoolbarBrand.getItem("realname").url) { 
                            window.location.href = that.datatoolbarBrand.getItem("realname").url; 
                        } 
                        break;
                } 
            }); 
        },
        tabbarFull_create(){
            var mytabbar = new TabbarDHX(null, {
                mode: "top",
                tabAutoWidth: true,
                // tabAlign: 'center',
                activeTab: "home_mine",
                views: [
                    {   id:"home_lookup", tab: "查看" },
                    {   id:"home_trees", tab: "类别" },
                    {   id:"home_rank", tab: "排行榜" },
                    {   id:"home_mine", tab: "我的" },
                    {   id:"home_forum", tab: "论坛" },
                    {   id:"home_help", tab: "帮助" },
                    {   id:"home_aboutus", tab: "关于我们" },
                ]
            });
            return mytabbar;
        },
        tabbarFull_reload(){
            this.tabbarFull.getCell("home_mine").attach(this.layoutMine);
        },
        tabbarFull_event(){
            var that = this;
            this.tabbarFull.events.on("change", function(id, prev){
                switch(id){
                    case "home_lookup":
                        LayoutLookup.reload()
                        that.tabbarFull.getCell("home_lookup").attach(that.layoutLookup);
                        break;
                    case "home_trees":
                        LayoutTrees.reload()
                        that.tabbarFull.getCell("home_trees").attach(that.layoutTrees);
                        break;
                    case "home_rank":
                        LayoutRank.reload()
                        that.tabbarFull.getCell("home_rank").attach(that.layoutRank);
                        break;
                    case "home_mine":
                        LayoutMine.reload()
                        that.tabbarFull.getCell("home_mine").attach(that.layoutMine);
                        break;
                    case "home_forum":
                        LayoutForum.reload()
                        that.tabbarFull.getCell("home_forum").attach(that.layoutForum);
                        break;
                    case "home_aboutus":
                        LayoutAboutUs.reload()
                        that.tabbarFull.getCell("home_aboutus").attach(that.layoutAboutUs);
                        break;
                }
            });
        },
    },
    beforeDestroy() {
    },
    
};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "//at.alicdn.com/t/font_2948614_cxyj6365ri.css"; /* 我 */
@import "../../css/app.css";
@import "../../css/markdown/default.css"
</style>
