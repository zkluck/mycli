/**
 * @description 创建项目类型选择
 */

export const changeTemplate = () => {
  return {
    type: "list",
    name: "template",
    choices: [
      {
        name: "react",
      },
      {
        name: "vue",
      },
    ],
    message: "Select a framework",
  };
};
