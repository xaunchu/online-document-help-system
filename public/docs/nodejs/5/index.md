# npm run dev 提示找不到DescriptionDataMatcherRulePlugin的解决

by 金健 @2021-10-03



原因是webpack的新版本把DescriptionDataMatcherRulePlugin改成了ObjectMatcherRulePlugin。 vue-loader在版本15.9.8中修复了该问题。 所以只要将vue-loader升级到15.9.8以上。 查看了`./pacakge.json`文件，发现其中的vue-loader版本是"^15.9.6"。 所以只要升级vue-loader包就可以了。
