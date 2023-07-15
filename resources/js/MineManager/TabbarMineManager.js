import 'default-passive-events';
import {
    Layout as LayoutDHX,
    Sidebar as SidebarDHX,
    Tabbar as TabbarDHX,
} from "dhx-suite-package";
import { TabbarMineStatistics } from './TabbarMineStatistics';
import { LayoutMineMemos } from './LayoutMineMemos';
import { LayoutMineArticles } from './MineArticles/LayoutMineArticles';
import { LayoutMineAlbums } from './LayoutMineAlbums';
import { LayoutMineHomework } from './LayoutMineHomework';
import { LayoutMineCategories } from './LayoutMineCategories';

var TabbarMineManager = ({
    orgid: null,
    // 0
    tabbarMineManager: null,
    init(orgid) {
        this.orgid = orgid;
        if (this.tabbarMineManager) {
            this.tabbarMineManager.destructor();
        }
        this.tabbarMineManager = this.tabbarMineManager_create()
        this.tabbarMineManager_event()
        this.tabbarMineManager_reload()
        return this.tabbarMineManager;
    },
    tabbarMineManager_create() {
        let mytabbar = new TabbarDHX(null, {
            mode: "left",
            tabWidth: 90,
            activeTab: "layoutMineArticles",
            views: [
                { id: "tabbarMineStatistics", tab: "统计" },
                { id: "layoutMineMemos", tab: "速记" },
                { id: "layoutMineArticles", tab: "文章" },
                { id: "layoutMineAlbums", tab: "文集" },
                { id: "layoutMineCategories", tab: "类别" },
                { id: "layoutMineHomework", tab: "课程" },
            ],
        });
        return mytabbar;
    },
    tabbarMineManager_event() {

    },
    tabbarMineManager_reload() {
        // 1
        this.tabbarMineManager
            .getCell("tabbarMineStatistics")
            .attach(TabbarMineStatistics.init());
        // 2
        this.tabbarMineManager
            .getCell("layoutMineMemos")
            .attach(LayoutMineMemos.init());
        // 2
        this.tabbarMineManager
            .getCell("layoutMineArticles")
            .attach(LayoutMineArticles.init(this.orgid));
        // 3
        this.tabbarMineManager
            .getCell("layoutMineAlbums")
            .attach(LayoutMineAlbums.init());
        // 4
        this.tabbarMineManager
            .getCell("layoutMineHomework")
            .attach(LayoutMineHomework.init());
        // 5
        this.tabbarMineManager
            .getCell("layoutMineCategories")
            .attach(LayoutMineCategories.init());
    },
})

export {
    TabbarMineManager,
}
