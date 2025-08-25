
import ejs from "ejs";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";

export function hasTemplate (template) {
  return ['vue', 'vue-ts', 'react', 'react-ts'].includes(template)
}

export function getSupportTs (template) {
  return ['vue-ts', 'react-ts'].includes(template)
}

let files = []
let dirs = []
export function getFiles (template, dir) {
  const templatePath = `./bin/templates/${template}/`
  const rootFiles = fs.readdirSync(templatePath, 'utf-8')
  rootFiles.map(item => {
    const stat = fs.lstatSync(templatePath + item)
    const isDir = stat.isDirectory()
    if (isDir) {
      const itemDir = `${template}/${item}/`.replace(/react\//g, '')
      dirs.push(itemDir)
      getFiles(`${template}/${item}`, itemDir)
    } else files.push((dir ? dir : '') + item)
  })
  return { files, dirs }
}


const __dirname = fileURLToPath(import.meta.url);
/**
  * @description 复制文件，比如图片/图标静态资源
  * @param {*} rootPath 根目录
  * @param {*} template 模板
  * @param {*} item 静态模板文件
  */
export function copyFile (rootPath, template, item) {
  const fromFileName = path.resolve(
    __dirname,
    `../../templates/${template}/${item}`
  );
  const toFileName = `${rootPath}/${item}`;
  const rs = fs.createReadStream(fromFileName, {
    autoClose: true,
    encoding: "utf-8",
    highWaterMark: 64 * 1024 * 1024,
    flags: "r",
  });
  const ws = fs.createWriteStream(toFileName, {
    encoding: "utf-8",
    flags: "a",
    highWaterMark: 16 * 1024 * 1024,
    autoClose: true,
  });
  rs.on("data", (chunk) => {
    const wsFlag = ws.write(chunk, "utf-8");
    if (!wsFlag) {
      rs.pause();
    }
  });
  ws.on("drain", () => {
    // 继续读取
    rs.resume();
  });

  rs.on("end", () => {
    ws.end();
  });
}


/**
  * @description 解析ejs模板
  * @param {Object} config
  * @param {String} templateName
  * @param {String} templatePath
  * @returns code
  */
export function getCode (config, templateName, templatePath) {
  const template = fs.readFileSync(
    path.resolve(__dirname, `../../templates/${templateName}/${templatePath}`)
  );
  const code = ejs.render(template.toString(), {
    ...config,
  });
  return code;
}
