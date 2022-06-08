<template>
  <html lang="zh-cn">
  <div style="display: flex; height: 100%">
    <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
  </div>
  </html>
</template>
<script>
import 'default-passive-events';
import { ajax as AjaxDHX, message as MessageDHX, TreeCollection } from "dhx-suite-package";
import { Layout as LayoutDHX, Toolbar as ToolbarDHX, Tabbar as TabbarDHX} from "dhx-suite-package";
import { layoutCategoriesManager } from '../CategoriesManager/layoutCategoriesManager';
import { layoutDiscoveryManager } from '../DiscoveryManager/layoutDiscoveryManager';
import { layoutMineManager } from '../MineManager/layoutMineManager'
import { layoutDocsManager } from '../DocsManager/layoutDocsManager'
import { layoutAboutUs } from '../AboutUs/layoutAboutUs';

export default {
    name: "layoutTopcontainer",
    data: () => ({
        // 0
        layoutTopcontainer: null,
        // 1
        toolbarBrand: null,
        datatoolbarBrand: new TreeCollection(),
        // 2
        tabbarContainer: null,
    }),
    mounted() {
        this.init()
    },
    methods: {
        init(){
            // layoutTopcontainer
            this.layoutTopcontainer = this.layoutTopcontainer_create(this.$refs.reflayoutTopcontainer);
            this.layoutTopcontainer_event();
            this.layoutTopcontainer_reload();
            // link to article
            // var articleid = this.getQueryVariable("articleid")
            // var keywords = this.getQueryVariable("keywords")
            // if(articleid!=false || keywords!==false){
            //     this.viewOfArticle(articleid, keywords)
            // }
        },
        // getQueryVariable(variable)
        // {
        //     if(window.location.pathname == "/view"){
        //         var query = window.location.search.substring(1);
        //         var vars = query.split("&");
        //         for (var i=0;i<vars.length;i++) {
        //             var pair = vars[i].split("=");
        //             if(pair[0] == variable){
        //                 return pair[1];
        //             }
        //         }
        //         return false;
        //     }else return false;
        // },
        // viewOfArticle(articleid, keywords){
        //     layoutDiscovery.setViewOfArticle(articleid, keywords)
        // },
        layoutTopcontainer_create(ref) {
            var mylayout = new LayoutDHX(ref, {
                type: "line",
                rows:[
                    {
                        id: "toolbarBrand",
                        height: "content"
                    },
                    {
                        id: "tabbarContainer",
                    },
                ]
            });
            return mylayout;
        },
        layoutTopcontainer_event() {

        },
        layoutTopcontainer_reload() {
            // toolbarBrand
            this.toolbarBrand = this.toolbarBrand_create();
            this.toolbarBrand_event();
            this.toolbarBrand_reload();
            this.layoutTopcontainer.getCell("toolbarBrand").attach(this.toolbarBrand);
            // // tabbarContainer
            this.tabbarContainer = this.tabbarContainer_create();
            this.tabbarContainer_event();
            this.tabbarContainer_reload();
            this.layoutTopcontainer.getCell("tabbarContainer").attach(this.tabbarContainer);
        },
        toolbarBrand_create() {
            var mytoolbar = new ToolbarDHX(null, {
                data: this.datatoolbarBrand,
            });
            return mytoolbar;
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
        tabbarContainer_create(){
            var mytabbar = new TabbarDHX(null, {
                mode: "top",
                tabAutoWidth: true,
                activeTab: "layoutDiscoveryManager",
                views: [
                    {   id:"layoutDiscoveryManager", tab: "发现" },
                    {   id:"layoutCategoriesManager", tab: "类别" },
                    {   id:"layoutMineManager", tab: "我的" },
                    {   id:"layoutDocsManager", tab: "帮助" },
                    // {   id:"layoutAboutUs", tab: "关于我们" },
                ]
            });
            mytabbar.hide()
            return mytabbar;
        },
        tabbarContainer_event(){
            // var that = this;
            // this.tabbarContainer.events.on("change", function(id, prev){
            //     switch(id){
            //         case "layoutDiscoveryManager":
            //             // LayoutDiscovery.reload() // 以前的代码import整个类，这是调用刷新的接口
            //             that.tabbarContainer.getCell("layoutDiscoveryManager").attach(layoutDiscoveryManager);
            //             break;
            //         case "layoutCategoriesManager":
            //             // LayoutCategory.reload()
            //             that.tabbarContainer.getCell("layoutCategoriesManager").attach(layoutCategoriesManager);
            //             break;
            //         case "layoutMineManager":
            //             // LayoutMine.reload()
            //             that.tabbarContainer.getCell("layoutMineManager").attach(layoutMineManager);
            //             break;
            //         case "layoutDocsManager":
            //             // LayoutDocs.reload()
            //             that.tabbarContainer.getCell("layoutDocsManager").attach(layoutDocsManager);
            //             break;
            //         case "layoutAboutUs":
            //             // LayoutAboutUs.reload()
            //             that.tabbarContainer.getCell("layoutAboutUs").attach(layoutAboutUs);
            //             break;
            //     }
            // });
        },
        tabbarContainer_reload(){
            this.tabbarContainer.getCell("layoutDiscoveryManager").attach(layoutDiscoveryManager);
            this.tabbarContainer.getCell("layoutCategoriesManager").attach(layoutCategoriesManager);
            this.tabbarContainer.getCell("layoutMineManager").attach(layoutMineManager);
            this.tabbarContainer.getCell("layoutDocsManager").attach(layoutDocsManager);
            // this.tabbarContainer.getCell("layoutAboutUs").attach(layoutAboutUs);
        },
    },
    beforeDestroy() {
    },

};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "//at.alicdn.com/t/font_2948614_okapnap7pfb.css"; /* 我 */
@import "../../css/app.css";
@import "../../css/markdown/default.css"
</style>
