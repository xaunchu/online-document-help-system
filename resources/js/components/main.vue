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
import { Ajax as AjaxDHX, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = true;
// scrollViewConfig.autoHide = false;
import { layoutLookup } from '../LookupManager/layoutLookup';
import { layoutTrees } from '../TreesManager/layoutTrees';
import { layoutRank } from '../RankManager/layoutRank';
import { layoutMine } from '../MineManager/layoutMine'
import { layoutForum } from '../ForumManager/layoutForum';
import { layoutAboutUs } from '../AboutUs/layoutAboutUs';
// const { marked } = require('marked');

export default {
    name: "layoutFull",
    data: () => ({
        layoutFull: null,
        tabbarFull: null,
    }),
    mounted() {
        // main layout
        this.layoutFull = this.layoutTopcontainer_create(this.$refs.reflayoutTopcontainer);
        // tabbar
        this.tabbarFull = this.tabbarFull_create()
        this.tabbarFull.getCell("home_lookup").attach(layoutLookup); 
        this.tabbarFull.getCell("home_trees").attach(layoutTrees); 
        this.tabbarFull.getCell("home_rank").attach(layoutRank);
        this.tabbarFull.getCell("home_mine").attach(layoutMine);
        this.tabbarFull.getCell("home_forum").attach(layoutForum);
        this.tabbarFull.getCell("home_aboutus").attach(layoutAboutUs);
        this.layoutFull.getCell("main_layout").attach(this.tabbarFull);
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
                    //     id: "logo",
                    //     type: "customHTML",
                    //     css: "dhx_demo-sidebar__logo",
                    //     html: "<img src='./assets/img/logo.svg' alt='dhtmlxLogo'>",
                    // },
                    {   id:"home_lookup", tab: "查看" },
                    {   id:"home_trees", tab: "类别" },
                    {   id:"home_rank", tab: "排行榜" },
                    {   id:"home_mine", tab: "我的" },
                    {   id:"home_forum", tab: "论坛" },
                    {   id:"home_aboutus", tab: "关于我们" },
                ]
            });
            return mytabbar;
        },
    },
    beforeDestroy() {
    },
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
