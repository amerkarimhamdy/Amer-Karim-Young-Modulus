// Amer Karim Young Modulus - stress, strain and the modulus of a stretched wire (no DOM)
(function (root) {
  'use strict';

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // Stress in pascals from a force in newtons and an area in square metres.
  function stress(force, area) {
    return positive(force, 'القوة') / positive(area, 'المساحة');
  }

  // Strain, dimensionless, from the extension and the original length in the same unit.
  function strain(extension, length) {
    return positive(extension, 'الاستطالة') / positive(length, 'الطول الأصلي');
  }

  // The area of a circular wire from its diameter, both in metres.
  function areaFromDiameter(diameter) {
    var d = positive(diameter, 'القطر');
    return Math.PI * d * d / 4;
  }

  // Young's modulus from the four measured quantities, in pascals.
  function youngModulus(force, area, length, extension) {
    return stress(force, area) / strain(extension, length);
  }

  // The extension the same wire would show under another load.
  function extension(force, length, area, modulus) {
    return positive(force, 'القوة') * positive(length, 'الطول الأصلي') /
      (positive(area, 'المساحة') * positive(modulus, 'معامل يونج'));
  }

  // Elastic energy stored in the wire, half the force times the extension.
  function energyStored(force, extensionM) {
    return 0.5 * Number(force) * Number(extensionM);
  }

  // Energy per unit volume, half stress times strain, which is the area under the graph.
  function energyDensity(stressPa, strainValue) {
    return 0.5 * Number(stressPa) * Number(strainValue);
  }

  // The modulus from a load against extension table: the gradient gives the stiffness, the area and
  // length turn it into the modulus. Points are [load in newtons, extension in metres].
  function modulusFromTable(points, length, area) {
    if (!Array.isArray(points) || points.length < 2) throw new Error('الجدول محتاج قراءتين على الأقل');
    var n = points.length;
    var sx = 0, sy = 0, sxx = 0, sxy = 0;
    points.forEach(function (p) {
      if (!Array.isArray(p) || p.length !== 2) throw new Error('كل قراءة لازم تكون [الحمل, الاستطالة]');
      var x = Number(p[1]), y = Number(p[0]);
      if (!isFinite(x) || !isFinite(y)) throw new Error('القراءة فيها رقم مش صحيح');
      sx += x; sy += y; sxx += x * x; sxy += x * y;
    });
    var denominator = n * sxx - sx * sx;
    if (Math.abs(denominator) < 1e-18) throw new Error('الاستطالات كلها متساوية، مفيش ميل');
    var gradient = (n * sxy - sx * sy) / denominator;
    if (gradient <= 0) throw new Error('الميل لازم يكون موجب: الاستطالة بتزيد مع الحمل');
    var L = positive(length, 'الطول الأصلي');
    var A = positive(area, 'المساحة');
    return { gradient: gradient, modulus: gradient * L / A };
  }

  // Pascals as gigapascals, which is the unit these answers are usually quoted in.
  function toGigapascals(pa) {
    return Number(pa) / 1e9;
  }

  var api = {
    stress: stress,
    strain: strain,
    areaFromDiameter: areaFromDiameter,
    youngModulus: youngModulus,
    extension: extension,
    energyStored: energyStored,
    energyDensity: energyDensity,
    modulusFromTable: modulusFromTable,
    toGigapascals: toGigapascals
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.YoungModulus = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);