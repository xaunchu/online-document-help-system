import 'default-passive-events';
import {
    DataCollection,
    Layout as LayoutDHX,
    Form as FormDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    DataView as DataViewDHX,
    Chart as ChartDHX,
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

var TabbarMineStatistics = ({
    tabbarMineStatistics: null,
    // 2.1.1.1
    chartMineStatistics: null,
    init() {
        this.tabbarMineStatistics = this.tabbarMineStatistics_create();
        this.tabbarMineStatistics_event();
        this.tabbarMineStatistics_reload();
        return this.tabbarMineStatistics;
    },
    tabbarMineStatistics_create() {
        var mytabbar = new TabbarDHX(null, {
            mode: "bottom",
            views: [
                { id: "chartMineStatistics", tab: "统计图", },
                { id: "thumb", tab: "获赞", html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：0</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的类别树：《XXXX》 </p></div>", },
                { id: "comment", tab: "评论", html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：0</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的类别树：《XXXX》 </p></div>", },
                { id: "collect", tab: "收藏", html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：0</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的类别树：《XXXX》 </p></div>", },
                { id: "use", tab: "引用", html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：0</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的类别树：《XXXX》</p></div>", },
                { id: "message", tab: "消息", }
            ],
        });
        return mytabbar;
    },
    tabbarMineStatistics_event() {
        var that = this;
        var myevents = this.tabbarMineStatistics.events;
        myevents.on("change", function (id) {
            switch (id) {
                case "thumb":
                    //console.log("dassda");
                    AjaxDHX.get("/MineManager/Most/action")
                        .then(function (res) {
                            // document.getElementById("thumb").innerHTML = "点赞量最高的文章" + res.title + "<br/>";
                            console.log(res);
                        }).catch(function (err) {
                            console.log(err);
                        });
                    break;
                case "comment":
                    break;
                case "collect":
                    break;
                case "use":
                    break;
            }
        })
    },
    tabbarMineStatistics_reload() {
        // 1
        this.chartMineStatistics = this.chartMineStatistics_create()
        this.chartMineStatistics_event()
        this.chartMineStatistics_reload()
        this.tabbarMineStatistics
            .getCell("chartMineStatistics")
            .attach(this.chartMineStatistics);
    },
    chartMineStatistics_create() {
        var mychart = new ChartDHX(null, {
            type: "bar",
            resizable: true,
            scales: {
                bottom: {
                    text: "type",
                },
                left: {
                    maxTicks: 10,
                    max: 250,
                    min: 0,
                },
            },
            series: [
                {
                    id: "ClickNum",
                    value: "点击数",
                    color: "#81C4E8",
                    fill: "#81C4E8",
                },
                {
                    id: "LikeNum",
                    value: "获赞数",
                    color: "#5E83BA",
                    fill: "#5E83BA",
                },
                {
                    id: "CiteNum",
                    value: "引用数",
                    color: "#11448B",
                    fill: "#11448B",
                },
                {
                    id: "CommentNum",
                    value: "评论数",
                    color: "#191970",
                    fill: "#191970",
                },
            ],
            legend: {
                series: ["ClickNum", "LikeNum", "CiteNum", "CommentNum",],
                halign: "right",
                valign: "top",
            },
            data: [
                { "type": "文章", "点击数": 200, "获赞数": 52, "引用数": 72, "评论数": 34 },
                { "type": "文集", "点击数": 15, "获赞数": 13, "引用数": 2, "评论数": 6 },
                { "type": "类别", "点击数": 25, "获赞数": 10, "引用数": 12, "评论数": 14 },
            ]
        });
        return mychart;
    },
    chartMineStatistics_event() {
        var that = this;
        var myevents = this.chartMineStatistics.events;
        myevents.on("toggleSeries", id => {
            const keyId = Math.random();
            this.events = [{ keyId, name: "toggleSeries", value: id }].concat(this.events);
        });
        myevents.on("resize", size => {
            const keyId = Math.random();
            this.events = [{ keyId, name: "resize", value: JSON.stringify(size) }].concat(this.events);
        });
        myevents.on("serieClick", (id, value) => {
            const infoSerieClick = { id, value };
            const keyId = Math.random();
            this.events = [{ keyId, name: "serieClick", value: infoSerieClick }].concat(this.events);
        });
    },
    chartMineStatistics_reload() {

    },

    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

export {
    TabbarMineStatistics
}
