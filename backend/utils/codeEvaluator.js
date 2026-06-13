const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const executeCode = async (code, language, input) => {
  const fileId = uuidv4();
  let command, fileName, compileCommand;
  switch (language) {
    case 'python':
      fileName = `${fileId}.py`;
      fs.writeFileSync(fileName, code);
      command = `python ${fileName}`;
      break;
    case 'javascript':
      fileName = `${fileId}.js`;
      fs.writeFileSync(fileName, code);
      command = `node ${fileName}`;
      break;
    default:
      throw new Error(`Language ${language} not supported in demo`);
  }
  return new Promise((resolve, reject) => {
    exec(command, { timeout: 3000, input }, (error, stdout, stderr) => {
      fs.unlinkSync(fileName);
      if (error) resolve({ output: stderr || error.message, error: true });
      else resolve({ output: stdout, error: false });
    });
  });
};

exports.evaluateCode = executeCode;