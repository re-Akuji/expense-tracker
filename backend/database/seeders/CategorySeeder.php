<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Transport' 
            ],
            [
                'name' => 'Food'
            ],
            [
                'name' => 'Utilities'
            ]
        ];

        foreach($categories as $category) {
            Category::firstOrCreate([
                'user_id' => 1,
                'name' => $category['name']
            ]);
        }
    }
}
