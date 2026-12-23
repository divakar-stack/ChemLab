const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('db', 'wasm');

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const backendBlock = new RegExp(`^${escapeRegExp(path.join(__dirname, 'backend'))}[\\\\/]`);
const distBlock = new RegExp(`^${escapeRegExp(path.join(__dirname, 'dist'))}[\\\\/]`);

const existingBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : config.resolver.blockList
    ? [config.resolver.blockList]
    : [];

// Exclude only root-level backend/ and dist/ directories, never node_modules/*/dist/
config.resolver.blockList = [
  ...existingBlockList,
  backendBlock,
  distBlock,
];

module.exports = config;
