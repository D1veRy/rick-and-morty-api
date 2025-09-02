module.exports = {
  extends: [
    'react-app',
    'react-app/jest',
    'prettier'
  ],
  rules: {
    // Отключаем предупреждения о неиспользуемых экспортах
    // так как они могут использоваться через реэкспорты или в будущем
    'import/no-unused-modules': 'off'
  }
};
