import { ListingType } from '@marketplace/core/configuration/util';
import { attribute, below, beside, shown, table } from './parts';

/** With a tank or a battery. What a listing doesn't have simply isn't shown. */
export const car: ListingType = {
  label: 'Cars',
  attributes: [
    attribute('brand', 'Brand', 'person-or-company', {
      settings: { who: 'brand' },
      filter: 'list',
      onCard: true,
    }),
    attribute('year', 'First registered', 'number', {
      settings: { format: 'year' },
      filter: 'range',
      onCard: true,
      required: true,
    }),
    attribute('mileage', 'Mileage', 'measurement', {
      unit: 'km',
      filter: 'range',
      onCard: true,
      required: true,
    }),
    attribute('engine', 'Runs on', 'single-choice', {
      options: ['Petrol', 'Diesel', 'Electricity', 'Petrol and electricity'],
      filter: 'list',
      onCard: true,
      required: true,
    }),
    attribute('power', 'Power', 'measurement', { unit: 'hp', filter: 'range' }),
    attribute('gearbox', 'Gearbox', 'single-choice', {
      options: ['Manual', 'Automatic'],
      filter: 'list',
    }),
    attribute('body', 'Body', 'single-choice', {
      options: [
        'Small car',
        'Hatchback',
        'Estate',
        'Van',
        'Coupé',
        'Convertible',
      ],
      filter: 'list',
    }),
    attribute('seats', 'Seats', 'number', { filter: 'range' }),
    attribute('boot', 'Boot', 'measurement', { unit: 'l' }),
    attribute('dimensions', 'Dimensions', 'dimensions', { unit: 'cm' }),
    attribute('colour', 'Colour', 'colour', { filter: 'list' }),
    attribute('fuel-use', 'Fuel per 100 km', 'measurement', {
      unit: 'l',
      group: 'Running it',
    }),
    attribute('power-use', 'Electricity per 100 km', 'measurement', {
      unit: 'kWh',
      group: 'Running it',
    }),
    attribute('tank', 'Tank', 'measurement', {
      unit: 'l',
      group: 'Running it',
    }),
    attribute('range', 'Range with a full battery', 'measurement', {
      unit: 'km',
      group: 'Running it',
      filter: 'range',
    }),
    attribute('tax', 'Tax a year', 'price', { group: 'Running it' }),
    attribute('emissions', 'Emission standard', 'single-choice', {
      options: ['Euro 6', 'Euro 5', 'Euro 4', 'Euro 3'],
      group: 'Running it',
      filter: 'list',
    }),
    attribute('tyres', 'Tread of the tyres', 'measurement', {
      unit: 'mm',
      group: 'Condition',
    }),
    attribute('battery-health', 'Health of the battery', 'number', {
      settings: { format: 'percent' },
      group: 'Condition',
    }),
    attribute('owners', 'Owners so far', 'number', { group: 'Condition' }),
    attribute('inspection', 'Inspection until', 'date', {
      group: 'Condition',
    }),
    table(
      'service-book',
      'Service book',
      [
        { name: 'day', label: 'Day', type: 'date', required: true },
        { name: 'what', label: 'What was done', required: true },
        { name: 'km', label: 'Mileage', type: 'number', unit: 'km' },
        { name: 'who', label: 'By' },
      ],
      { group: 'Condition' },
    ),
    attribute('equipment', 'Equipment', 'multiple-choice', {
      options: [
        'Air conditioning',
        'Tow bar',
        'Heated seats',
        'Parking sensors',
        'Roof rails',
        'Winter tyres',
      ],
      filter: 'list',
    }),
  ],
  slots: {
    main: [
      below(
        shown('facts/headline-number', {
          numbers: [
            { field: 'mileage', usual: 95_000, better: 'less' },
            { field: 'range', usual: 330 },
            { field: 'owners', usual: 2, better: 'less' },
          ],
        }),
        shown('calculators/running-costs', {
          title: 'What it costs to drive',
          asks: [
            {
              name: 'distance',
              label: 'You drive in a year',
              unit: 'km',
              standard: 12_000,
              min: 1_000,
              max: 50_000,
              step: 1_000,
            },
            {
              name: 'petrol',
              label: 'A liter of fuel costs',
              unit: 'money',
              standard: 1.7,
              min: 0.8,
              max: 3,
              step: 0.05,
            },
            {
              name: 'electricity',
              label: 'A kWh costs',
              unit: 'money',
              standard: 0.3,
              min: 0.05,
              max: 1,
              step: 0.01,
            },
          ],
          costs: [
            {
              name: 'Fuel',
              field: 'fuel-use',
              usual: 7.2,
              uses: 'distance',
              per: 100,
              priceFrom: 'petrol',
            },
            {
              name: 'Electricity',
              field: 'power-use',
              usual: 18.5,
              uses: 'distance',
              per: 100,
              priceFrom: 'electricity',
            },
            { name: 'Tax', field: 'tax' },
            { name: 'Insurance', amount: 520 },
            { name: 'Service and repairs', amount: 640 },
            { name: 'Tyres', amount: 480, uses: 'distance', per: 40_000 },
          ],
          losesEachYear: 14,
          note: 'Insurance and repairs are what most people pay. Yours can be more or less.',
        }),
      ),
      beside(
        shown('calculators/range-by-conditions', {
          title: 'How far does it go?',
          field: 'range',
          conditions: [
            { group: 'Weather', name: 'Mild', percent: 100 },
            { group: 'Weather', name: 'Hot', percent: 92 },
            { group: 'Weather', name: 'Freezing', percent: 72 },
            { group: 'Where you drive', name: 'Everywhere', percent: 100 },
            { group: 'Where you drive', name: 'In town', percent: 115 },
            { group: 'Where you drive', name: 'Motorway', percent: 76 },
          ],
          asks: [
            {
              name: 'trip',
              label: 'Your longest trip without a break',
              unit: 'km',
              standard: 180,
              min: 20,
              max: 600,
              step: 10,
            },
          ],
        }),
        shown('scales/wear-meter', {
          title: 'What is left of it',
          parts: [
            {
              name: 'Tyres',
              field: 'tyres',
              fresh: 8,
              worn: 1.6,
              perYear: 1.6,
            },
            {
              name: 'Battery',
              field: 'battery-health',
              fresh: 100,
              worn: 70,
              perYear: 2,
            },
          ],
        }),
        shown('compatibility/space-check', {
          title: 'Does it fit your garage?',
          place: 'Your garage',
          goes: 'into',
          gap: 40,
        }),
        shown('labels/feature-tags', {
          title: 'Equipment',
          field: 'equipment',
        }),
      ),
      below(
        shown('records/dated-log', {
          title: 'Service book',
          field: 'service-book',
          gapMonths: 18,
          grows: true,
        }),
      ),
    ],
  },
};
