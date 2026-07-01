<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Department;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class FormManagementSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'create-material-requests',
            'edit-material-requests',
            'delete-material-requests',
            'view-material-requests',
            'submit-material-requests',
            'create-repair-orders',
            'edit-repair-orders',
            'delete-repair-orders',
            'view-repair-orders',
            'submit-repair-orders',
            'approve-requests',
            'recommend-requests',
            'reject-requests',
            'view-reports',
            'export-reports',
            'manage-users',
            'manage-departments',
            'manage-settings',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $roles = [
            'department-user',
            'department-head',
        ];

        $rolePermissions = [
            'department-user' => [
                'create-material-requests', 'edit-material-requests',
                'view-material-requests', 'submit-material-requests',
                'create-repair-orders', 'edit-repair-orders',
                'view-repair-orders', 'submit-repair-orders',
            ],
            'department-head' => Permission::pluck('name')->all(),
        ];

        foreach ($roles as $roleName) {
            $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
            if (isset($rolePermissions[$roleName])) {
                $role->syncPermissions($rolePermissions[$roleName]);
            }
        }

        $departments = [
            ['name' => 'Electrical Engineering', 'name_ne' => 'विद्युत अभियान्त्रिकी', 'code' => 'EE', 'slug' => 'electrical'],
            ['name' => 'Civil Engineering', 'name_ne' => 'सिभिल इन्जिनियरिङ', 'code' => 'CE', 'slug' => 'civil'],
            ['name' => 'Electronics Engineering', 'name_ne' => 'इलेक्ट्रोनिक्स अभियान्त्रिकी', 'code' => 'ELX', 'slug' => 'electronics'],
            ['name' => 'Mechanical Engineering', 'name_ne' => 'मेकानिकल अभियान्त्रिकी', 'code' => 'ME', 'slug' => 'mechanical'],
            ['name' => 'Information Technology', 'name_ne' => 'सूचना प्रविधि', 'code' => 'IT', 'slug' => 'information-technology'],
        ];

        foreach ($departments as $deptData) {
            Department::firstOrCreate(
                ['code' => $deptData['code']],
                $deptData
            );
        }

        $dept = Department::first();
        $deptId = $dept?->id;

        User::firstOrCreate(
            ['email' => 'deptuser@mmp.edu.np'],
            [
                'name' => 'Department User',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'department_id' => $deptId,
            ]
        )->assignRole('department-user');

        User::firstOrCreate(
            ['email' => 'depthead@mmp.edu.np'],
            [
                'name' => 'Department Head',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'department_id' => $deptId,
                'designation' => 'Department Head',
            ]
        )->assignRole('department-head');

        User::firstOrCreate(
            ['email' => 'admin@mmp.edu.np'],
            [
                'name' => 'Admin',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
                'is_active' => true,
                'designation' => 'System Administrator',
            ]
        )->assignRole('department-head');

        $this->command->info('Form Management roles and permissions seeded!');
    }
}
